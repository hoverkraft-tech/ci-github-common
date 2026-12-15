import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	WORKSPACE,
	PACKAGE,
	SHA,
	encode,
	file,
	fixture,
} from "../tests/fixtures/distribution.js";

describe("ActionDistributions - artifacts", () => {
	it("selects only the artifact from the completed current attempt", async (t) => {
		// Arrange
		const { automation, state } = fixture(t);
		state.artifacts.push({
			id: 19,
			name: "prepare-build-10-previous",
			created_at: "2026-12-12T09:00:00Z",
			expired: false,
		});

		// Act
		await automation.prepare();

		// Assert
		assert.equal(state.outputs["artifact-ids"], "20");
	});

	for (const [name, mutate] of [
		[
			"wrong workflow",
			(s) => {
				s.workflow.path = ".github/workflows/other.yml";
			},
		],
		[
			"missing artifact",
			(s) => {
				s.artifacts = [];
			},
		],
		[
			"expired artifact",
			(s) => {
				s.artifacts[0].expired = true;
			},
		],
		[
			"oversized artifact",
			(s) => {
				s.artifacts[0].size_in_bytes = 21 * 1024 * 1024;
			},
		],
		[
			"duplicate artifact",
			(s) => {
				s.artifacts.push(s.artifacts[0]);
			},
		],
		[
			"oversized PR",
			(s) => {
				s.pr.changed_files = 3001;
			},
		],
	]) {
		it(`rejects ${name}`, async (t) => {
			// Arrange
			const { automation, state } = fixture(t);
			mutate(state);

			// Act and assert
			await assert.rejects(automation.prepare());
			assert.equal(state.outputs["artifact-ids"], undefined);
		});
	}

	for (const [name, files] of [
		["path traversal", [file("../package.json")]],
		[
			"workflow path",
			[{ path: ".github/workflows/ci.yml", contents: encode("bad") }],
		],
		[
			"other package",
			[{ path: "actions/other/dist/index.js", contents: encode("bad") }],
		],
		["missing entrypoint", [file("licenses.txt")]],
		["empty artifact", []],
	]) {
		it(`rejects ${name} before any commit`, async (t) => {
			// Arrange
			const { automation, state, filename, write } = fixture(t);
			write(files);

			// Act and assert
			await assert.rejects(automation.commit(filename, WORKSPACE));
			assert.equal(state.commits.length, 0);
		});
	}

	it("refuses truncated trees and symlink distributions", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);
		write();
		state.tree.truncated = true;

		// Act and assert
		await assert.rejects(automation.commit(filename, WORKSPACE), /truncated/);
		state.tree.truncated = false;
		state.tree.tree = [
			{
				path: `${PACKAGE}/dist/index.js`,
				mode: "120000",
				type: "blob",
				sha: SHA,
			},
		];
		await assert.rejects(automation.commit(filename, WORKSPACE), /file mode/);
	});

	it("propagates an atomic commit conflict without retrying or forcing", async (t) => {
		// Arrange
		const { automation, github, filename, write } = fixture(t);
		write();
		let attempts = 0;
		const graphql = github.graphql;
		github.graphql = async (query, variables) => {
			if (variables.expression) return graphql(query, variables);
			attempts++;
			throw new Error("Expected head mismatch");
		};

		// Act and assert
		await assert.rejects(
			automation.commit(filename, WORKSPACE),
			/head mismatch/,
		);
		assert.equal(attempts, 1);
	});

	it("grouped lockfile and bundler updates select all affected configured packages", async (t) => {
		// Arrange
		const { automation, state } = fixture(t);

		automation.options.directories.push("actions/other", "actions/unaffected");
		state.files = [
			{ filename: `${PACKAGE}/package-lock.json` },
			{ filename: "actions/other/package.json" },
		];

		// Act
		const affected = await automation.affectedPackages(state.pr);

		// Assert
		assert.deepEqual(affected, [PACKAGE, "actions/other"]);
	});

	it("requires every affected package from the current attempt before committing a failed CI run", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);
		automation.options.directories.push("actions/other");
		state.files.push({ filename: "actions/other/package-lock.json" });
		state.run.conclusion = "failure";
		write();
		await automation.prepare();

		// Act and assert
		await assert.rejects(
			automation.commit(filename, WORKSPACE),
			/Missing required/,
		);
		state.artifacts.push({
			...state.artifacts[0],
			id: 21,
			name: "prepare-build-10-other",
			created_at: "2026-12-12T09:00:00Z",
		});
		await automation.prepare();
		assert.equal(state.outputs["artifact-ids"], "20");
		state.artifacts[1].created_at = "2026-12-12T10:01:00Z";
		const other = {
			path: "actions/other/dist/index.js",
			contents: encode("other"),
		};
		write([other], "prepare-build-10-other");
		await automation.prepare();
		assert.equal(state.outputs["artifact-ids"], "20,21");
		await automation.commit(filename, WORKSPACE);
		assert.equal(state.commits.length, 1);
		assert.deepEqual(state.commits[0].fileChanges.additions, [
			file("index.js"),
			file("licenses.txt"),
			other,
		]);
	});

	it("one package artifact cannot supply another package's output", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);
		automation.options.directories.push("actions/other");
		state.files.push({ filename: "actions/other/package-lock.json" });
		write([
			file("index.js"),
			{ path: "actions/other/dist/index.js", contents: encode("other") },
		]);

		// Act and assert
		await assert.rejects(automation.commit(filename, WORKSPACE), /one package/);
		assert.equal(state.commits.length, 0);
	});
});
