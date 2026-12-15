import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { DistributionOptions } from "./DistributionOptions.js";
import {
	WORKSPACE,
	PACKAGE,
	SHA,
	TRUSTED_SHA,
	BRANCH,
	encode,
	file,
	blob,
	fixture,
} from "../tests/fixtures/distribution.js";

describe("ActionDistributions - outputs", () => {
	for (const outputPattern of [false, true]) {
		it(`commits complete workspace outputs with glob=${outputPattern}`, async (t) => {
			// Arrange
			const outputs = ["actions/a/dist", "actions/b/dist"];
			const { automation, filename, state, write } = fixture(t, {
				workingDirectories: ".",
				outputDirectory: outputPattern ? "actions/**/dist" : outputs.join("\n"),
			});
			state.files = [{ filename: "pnpm-lock.yaml" }];
			state.baseTree.tree = outputs.map((path) => ({
				path,
				type: "tree",
				mode: "040000",
			}));
			write(
				outputs.map((output) => ({
					path: `${output}/index.js`,
					contents: encode("bundle"),
				})),
			);

			// Act
			await automation.commit(filename, WORKSPACE);

			// Assert
			assert.deepEqual(
				state.commits[0].fileChanges.additions.map((file) => file.path),
				outputs.map((output) => `${output}/index.js`),
			);
		});
	}

	for (const outputDirectory of [
		"dist\ndist",
		"dist\ndist/nested",
		"dist\n../outside",
		"",
	]) {
		it(`rejects ambiguous output allowlist ${JSON.stringify(outputDirectory)}`, () => {
			assert.throws(() => new DistributionOptions({ outputDirectory }));
		});
	}

	for (const options of [
		{ maxArtifactSize: 0 },
		{ maxArtifactSize: 129 },
		{ maxArtifactSize: 1.5 },
		{ maxArtifactSize: "bad" },
	]) {
		it(`rejects invalid artifact limits ${JSON.stringify(options)}`, () => {
			assert.throws(() => new DistributionOptions(options));
		});
	}

	for (const outputDirectory of [
		"actions/a/dist\nactions/b/dist",
		"actions/**/dist",
	]) {
		it(`requires complete workspace output and rejects neighboring paths with ${outputDirectory}`, async (t) => {
			// Arrange
			const { automation, state, filename, write } = fixture(t, {
				workingDirectories: ".",
				outputDirectory,
				requiredFiles: "index.js",
			});
			const allowed = [
				"actions/a/dist/index.js",
				"actions/b/dist/index.js",
			].map((path) => ({ path, contents: encode("bundle") }));
			state.baseTree.tree = ["actions/a/dist", "actions/b/dist"].map(
				(path) => ({
					path,
					type: "tree",
					mode: "040000",
				}),
			);
			state.tree.tree = [
				{ path: "actions/c/dist", type: "tree", mode: "040000" },
			];
			// Act / Assert: each rejected payload must leave the branch untouched.
			for (const files of [
				allowed.slice(0, 1),
				[...allowed, { path: "actions/a/action.yml", contents: encode("bad") }],
				[
					...allowed,
					{ path: "actions/c/dist/index.js", contents: encode("bad") },
				],
			]) {
				write(files);
				await assert.rejects(automation.commit(filename, WORKSPACE));
			}
			assert.deepEqual(state.commits, []);
			state.files = allowed.map(({ path: filename }) => ({ filename }));
			assert.deepEqual(await automation.affectedPackages(state.pr), []);
		});
	}

	it("glob publication removes stale chunks only inside directories from the trusted base", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t, {
			workingDirectories: ".",
			outputDirectory: "actions/**/dist",
			requiredFiles: "index.js",
		});
		state.baseTree.tree = [
			{ path: `${PACKAGE}/dist`, type: "tree", mode: "040000" },
		];
		const newDirectory = {
			path: "actions/new/dist/index.js",
			contents: encode("unrelated"),
		};
		state.tree.tree = [
			blob(file("index.js", "old")),
			blob(file("obsolete.js")),
			blob(newDirectory),
		];
		write([file("index.js")]);
		// Act
		await automation.commit(filename, WORKSPACE);
		// Assert
		assert.deepEqual(state.commits[0].fileChanges, {
			additions: [file("index.js")],
			deletions: [{ path: `${PACKAGE}/dist/obsolete.js` }],
		});
		assert.deepEqual(
			state.treeReads.map((read) => read.tree_sha),
			[TRUSTED_SHA, SHA],
		);
	});

	it("large artifacts use blob publication with a guarded single commit", async (t) => {
		// Arrange
		const { automation, state, github, filename, write } = fixture(t, {
			maxArtifactSize: 128,
		});
		const calls = [];
		github.rest.git.createBlob = async (input) => {
			calls.push(["blob", input.content.length]);
			return { data: { sha: "blob" } };
		};
		github.rest.git.getCommit = async () => ({
			data: { tree: { sha: "base-tree" } },
		});
		github.rest.git.createTree = async (input) => {
			calls.push(["tree", input]);
			return { data: { sha: "tree" } };
		};
		github.rest.git.createCommit = async (input) => {
			calls.push(["commit", input]);
			return { data: { sha: "new-head" } };
		};
		const graphql = github.graphql;
		github.graphql = async (query, input) => {
			if (query.includes("UpdateRefsInput")) {
				calls.push(["update", input.input]);
				return {};
			}
			if (query.includes("{ id }")) return { repository: { id: "repository" } };
			return graphql(query, input);
		};
		write([
			file("index.js", "x".repeat(16 * 1024 * 1024)),
			file("licenses.txt"),
		]);
		// Act
		await automation.commit(filename, WORKSPACE);
		// Assert
		assert.equal(state.commits.length, 0);
		assert.equal(calls.filter(([name]) => name === "commit").length, 1);
		assert.deepEqual(calls.at(-1), [
			"update",
			{
				repositoryId: "repository",
				refUpdates: [
					{
						name: `refs/heads/${BRANCH}`,
						beforeOid: SHA,
						afterOid: "new-head",
						force: false,
					},
				],
			},
		]);
	});

	it("the trusted writer enforces its own size limit before reading an oversized payload", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t, {
			maxArtifactSize: 1,
		});
		write([file("index.js", "a".repeat(1024 * 1024 + 1))]);
		// Act
		const result = automation.commit(filename, WORKSPACE);
		// Assert
		await assert.rejects(result, /size limit/);
		assert.deepEqual(state.commits, []);
	});

	for (const kind of ["duplicate", "symlink"]) {
		it(`rejects ${kind} downloaded output before committing`, async (t) => {
			// Arrange
			const { automation, state, filename, write } = fixture(t);
			write();
			if (kind === "duplicate")
				write([file("index.js")], "prepare-build-10-other");
			else {
				const target = path.join(
					filename,
					state.artifacts[0].name,
					WORKSPACE.slice(1),
					PACKAGE,
					"dist/index.js",
				);
				fs.rmSync(target);
				fs.symlinkSync("/etc/hosts", target);
			}

			// Act and assert
			await assert.rejects(
				automation.commit(filename, WORKSPACE),
				/Duplicate|symlinks/,
			);
			assert.deepEqual(state.commits, []);
		});
	}

	it("read-only comparison checks a human fork PR and reports stale chunks without committing", async (t) => {
		// Arrange
		const { automation, state, context, filename, write } = fixture(t);
		context.eventName = "pull_request";
		context.payload.pull_request.user = { login: "human", id: 123 };
		context.payload.pull_request.head.repo.full_name = "fork/repo";
		state.tree.tree = [blob(file("index.js")), blob(file("licenses.txt"))];
		write();

		// Act
		await automation.run("prepare-check");

		// Assert
		assert.equal(state.outputs["artifact-ids"], "20");
		await automation.run("check", {
			artifactPath: filename,
			workspace: WORKSPACE,
		});
		state.tree.tree.push(blob(file("obsolete.js")));
		await assert.rejects(
			automation.run("check", { artifactPath: filename, workspace: WORKSPACE }),
			/obsolete.js/,
		);
		assert.deepEqual(state.commits, []);
	});

	it("a partial rerun cannot select an earlier build even with the same run ID", async (t) => {
		// Arrange
		const { automation, state } = fixture(t);
		state.artifacts[0].created_at = "2026-12-12T09:59:59Z";

		// Act and assert
		await assert.rejects(automation.prepare(), /rerun all CI jobs/);
		assert.deepEqual(state.outputs, {});
	});

	it("accepts the official downloader's flattened single-artifact layout", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);
		write();
		const single = path.join(filename, state.artifacts[0].name);

		// Act
		await automation.commit(single, WORKSPACE);

		// Assert
		assert.equal(state.commits.length, 1);
	});
});
