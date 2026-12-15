import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DefaultArtifactClient } from "@actions/artifact";
import { makeRetriable } from "p-retry";

/** A test-only deletion boundary; artifact download is composed in action.yml. */
export class DiscardFixtures {
	static read(directory, filename) {
		const file = path.join(fs.realpathSync(directory), filename);
		const stat = fs.lstatSync(file);
		assert.ok(
			stat.isFile() &&
				fs.realpathSync(file) === file &&
				stat.size <= 4 * 1024 * 1024,
		);
		return JSON.parse(fs.readFileSync(file, "utf8"));
	}
	static write(directory, filename, value) {
		const data = JSON.stringify(value);
		assert.ok(Buffer.byteLength(data) <= 4 * 1024 * 1024);
		fs.writeFileSync(path.join(directory, filename), data);
	}

	constructor({
		core,
		context,
		client = new DefaultArtifactClient(),
		temporaryDirectory = process.env.RUNNER_TEMP,
	}) {
		Object.assign(this, { core, context });
		// Name lookup can briefly lag behind upload finalization and ID downloads.
		const retry = {
			retries: 3,
			shouldRetry: ({ error }) => error.name === "ArtifactNotFoundError",
		};
		this.client = {
			getArtifact: makeRetriable(client.getArtifact.bind(client), retry),
			deleteArtifact: makeRetriable(client.deleteArtifact.bind(client), retry),
		};
		this.temporaryDirectory = fs.realpathSync(temporaryDirectory);
	}

	async plan(value) {
		assert.match(value, /^[1-9]\d*(,[1-9]\d*)*$/);
		const ids = value.split(",").map(Number);
		assert.ok(ids.every(Number.isSafeInteger));
		assert.ok(ids.length <= 32 && new Set(ids).size === ids.length);
		const root = fs.mkdtempSync(
			path.join(this.temporaryDirectory, "ci-discard-"),
		);
		DiscardFixtures.write(root, "plan.json", { ids });
		this.core.setOutput("root", root);
		this.core.setOutput("directory", path.join(root, "downloads"));
	}

	root(value) {
		const root = fs.realpathSync(value);
		assert.equal(path.dirname(root), this.temporaryDirectory);
		assert.ok(path.basename(root).startsWith("ci-discard-"));
		return root;
	}

	async remove(value) {
		const root = this.root(value);
		const { ids } = DiscardFixtures.read(root, "plan.json");
		const names = [];
		const downloads = path.join(root, "downloads");
		const manifests = [
			...fs.globSync(["report.json", "*/report.json"], { cwd: downloads }),
		];
		assert.equal(manifests.length, ids.length);
		const matched = new Set();
		for (const file of manifests) {
			const result = DiscardFixtures.read(downloads, file);
			assert.match(
				result.artifactName,
				/^ci-report-[0-9]+-[A-Za-z0-9_-]+-[a-f0-9-]{36}$/,
			);
			assert.equal(result.version, 1);
			const invalid =
				result.outcome === "success" &&
				Array.isArray(result.errors) &&
				result.errors.length > 0;
			assert.ok(
				["failure", "cancelled"].includes(result.outcome) || invalid,
				"Successful valid report evidence must remain retained",
			);
			assert.equal(result.run, String(this.context.runId));
			assert.equal(
				Number(result.attempt),
				Number(process.env.GITHUB_RUN_ATTEMPT),
			);
			const { artifact: current } = await this.client.getArtifact(
				result.artifactName,
			);
			assert.ok(ids.includes(current.id) && !matched.has(current.id));
			matched.add(current.id);
			names.push(result.artifactName);
		}
		// The official SDK keeps deletion scoped to the current run.
		for (const name of names) await this.client.deleteArtifact(name);
	}

	cleanup(root) {
		fs.rmSync(this.root(root), { recursive: true, force: true });
	}
}
