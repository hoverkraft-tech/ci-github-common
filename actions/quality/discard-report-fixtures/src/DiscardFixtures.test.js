import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { setImmediate } from "node:timers/promises";
import { DiscardFixtures } from "./DiscardFixtures.js";

describe("DiscardFixtures", () => {
	it("cleanup validates the batch before deletion and tolerates delayed artifact names", async (t) => {
		// Arrange
		const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "discard-test-"));
		t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
		const previousAttempt = process.env.GITHUB_RUN_ATTEMPT;
		process.env.GITHUB_RUN_ATTEMPT = "1";
		t.after(() => {
			if (previousAttempt === undefined) delete process.env.GITHUB_RUN_ATTEMPT;
			else process.env.GITHUB_RUN_ATTEMPT = previousAttempt;
		});
		const outputs = {},
			deleted = [];
		const delayed = new Set();
		const visible = (operation) => {
			if (delayed.delete(operation)) {
				const error = new Error("Artifact name is not visible yet");
				error.name = "ArtifactNotFoundError";
				throw error;
			}
		};
		const artifacts = [1, 2].map((id) => ({
			id,
			name: `ci-report-1-test-${String(id).repeat(36)}`,
			workflow_run: { id: 12 },
			expired: false,
		}));
		const fixtures = new DiscardFixtures({
			temporaryDirectory: temporary,
			core: {
				setOutput: (name, value) => {
					outputs[name] = value;
				},
			},
			context: { repo: { owner: "owner", repo: "repo" }, runId: 12 },
			client: {
				getArtifact: async (name) => {
					visible("lookup");
					return { artifact: artifacts.find((item) => item.name === name) };
				},
				deleteArtifact: async (name) => {
					visible("delete");
					deleted.push(name);
				},
			},
		});
		await fixtures.plan("1,2");
		for (const artifact of artifacts) {
			const directory = path.join(outputs.directory, artifact.name);
			fs.mkdirSync(directory, { recursive: true });
			fs.writeFileSync(
				path.join(directory, "report.json"),
				JSON.stringify({
					version: 1,
					artifactName: artifact.name,
					outcome: artifact.id === 1 ? "failure" : "success",
					errors: [],
					run: "12",
					attempt: "1",
				}),
			);
		}

		// Act and assert
		await assert.rejects(fixtures.remove(outputs.root), /must remain retained/);
		assert.deepEqual(deleted, []);
		const healthy = path.join(
			outputs.directory,
			artifacts[1].name,
			"report.json",
		);
		const result = JSON.parse(fs.readFileSync(healthy, "utf8"));
		fs.writeFileSync(
			healthy,
			JSON.stringify({ ...result, outcome: "failure" }),
		);
		delayed.add("lookup").add("delete");
		t.mock.timers.enable({ apis: ["setTimeout"] });
		const removed = assert.doesNotReject(fixtures.remove(outputs.root));
		await setImmediate();
		t.mock.timers.tick(1000);
		await setImmediate();
		t.mock.timers.tick(1000);
		await removed;
		assert.deepEqual(
			new Set(deleted),
			new Set(artifacts.map((artifact) => artifact.name)),
		);
		fixtures.cleanup(outputs.root);
		assert.equal(fs.existsSync(outputs.root), false);
	});
});
