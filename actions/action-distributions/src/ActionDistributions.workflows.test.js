import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	WORKSPACE,
	PACKAGE,
	SHA,
	TRUSTED_SHA,
	BUILDER_PATH,
	workflowFile,
	encode,
	file,
	fixture,
} from "../tests/fixtures/distribution.js";

describe("ActionDistributions - workflows", () => {
	it("automatic writer discovery uses only base manifests and rejects newly introduced output paths", async (t) => {
		// Arrange
		const { automation, state, github, filename, write } = fixture(t, {
			workingDirectories: "",
		});
		state.pr.base.sha = "b".repeat(40);
		const discoveryRefs = [];
		github.rest.git.getTree = async ({ tree_sha }) => {
			discoveryRefs.push(tree_sha);
			return {
				data: {
					truncated: false,
					tree: [
						{
							path: `${PACKAGE}/package.json`,
							type: "blob",
							mode: "100644",
							sha: "manifest",
						},
						{ path: `${PACKAGE}/action.yml`, type: "blob", mode: "100644" },
					],
				},
			};
		};
		github.rest.git.getBlob = async ({ file_sha }) => {
			assert.equal(file_sha, "manifest");
			return {
				data: {
					encoding: "base64",
					content: encode(
						JSON.stringify({
							scripts: { build: "build" },
						}),
					),
				},
			};
		};
		state.files.push({ filename: "actions/untrusted/package.json" });
		write([
			...[file("index.js"), file("licenses.txt")],
			{
				path: "actions/untrusted/dist/index.js",
				contents: encode("untrusted"),
			},
		]);

		// Act and assert
		await assert.rejects(
			automation.commit(filename, WORKSPACE),
			/outside allowed/,
		);
		assert.deepEqual(discoveryRefs, [state.pr.base.sha]);
		assert.equal(state.commits.length, 0);
	});

	it("resolves the builder only from the writer's pinned default-branch configuration", async (t) => {
		// Arrange
		const { automation, state } = fixture(t);
		// Run names are not an authorization source: a PR can change them.
		state.run.name = "PR-controlled name";
		state.workflow.name = "PR-controlled registry name";

		// Act
		await automation.prepare();

		// Assert
		assert.equal(state.outputs["artifact-ids"], "20");
		assert.deepEqual(state.workflowReads, [
			{
				owner: "owner",
				repo: "repo",
				expression: `${TRUSTED_SHA}:.github/workflows`,
			},
		]);
	});

	for (const [name, mutate, message] of [
		[
			"PR-only workflow with a spoofed builder name",
			(s) => {
				s.workflow.path = s.run.path = ".github/workflows/spoof.yml";
				s.run.name = "Build";
			},
			/Unexpected builder/,
		],
		[
			"different run path",
			(s) => {
				s.run.path = ".github/workflows/spoof.yml";
			},
			/Unexpected builder run path/,
		],
		[
			"duplicate default-branch names",
			(s) => {
				s.definitions.push(
					workflowFile("other.yml", "name: Build\non: pull_request"),
				);
			},
			/exactly one trusted workflow/,
		],
		[
			"missing builder",
			(s) => {
				s.definitions.pop();
			},
			/exactly one trusted workflow/,
		],
		[
			"missing writer",
			(s) => {
				s.definitions.shift();
			},
			/one exact builder name/,
		],
		[
			"missing filter",
			(s) => {
				s.definitions[0].object.text = "on: workflow_run";
			},
			/one exact builder name/,
		],
		[
			"wildcard filter",
			(s) => {
				s.definitions[0].object.text =
					'on: {workflow_run: {workflows: ["Build*"]}}';
			},
			/one exact builder name/,
		],
		[
			"multiple builders",
			(s) => {
				s.definitions[0].object.text =
					"on: {workflow_run: {workflows: [Build, Other]}}";
			},
			/one exact builder name/,
		],
		[
			"builder without a PR trigger",
			(s) => {
				s.definitions[1].object.text = "name: Build\non: push";
			},
			/pull_request trigger/,
		],
		[
			"truncated configuration",
			(s) => {
				s.definitions[1].object.isTruncated = true;
			},
			/complete regular workflow/,
		],
		[
			"symlink workflow",
			(s) => {
				s.definitions[1].mode = 0o120000;
			},
			/complete regular workflow/,
		],
		[
			"duplicate YAML keys",
			(s) => {
				s.definitions[1].object.text =
					"name: Build\nname: Other\non: pull_request";
			},
			/unique/,
		],
		[
			"incorrect writer event",
			(s) => {
				s.writer.event = "pull_request";
			},
			/workflow_run writer/,
		],
		[
			"mismatched writer revision",
			(s) => {
				s.writer.head_sha = SHA;
			},
			/writer revision/,
		],
	]) {
		it(`rejects ${name} before artifact selection or publication`, async (t) => {
			// Arrange
			const { automation, state, filename } = fixture(t);
			mutate(state);

			// Act and assert
			await assert.rejects(automation.prepare(), message);
			await assert.rejects(automation.commit(filename, WORKSPACE), message);
			assert.deepEqual(state.outputs, {});
			assert.deepEqual(state.commits, []);
		});
	}

	for (const trigger of [
		"[push, pull_request]",
		"{pull_request: {branches: [main]}}",
	]) {
		it(`supports builder trigger ${trigger} and YAML aliases in the writer`, async (t) => {
			// Arrange
			const { automation, state } = fixture(t);
			state.definitions[0].object.text =
				"run-name: &builder Build\non: {workflow_run: {workflows: [*builder]}}";
			state.definitions[1].object.text = `name: Build\non: ${trigger}`;

			// Act
			await automation.prepare();

			// Assert
			assert.equal(state.outputs["artifact-ids"], "20");
		});
	}

	it("supports the workflow path as its default name and a scalar filter", async (t) => {
		// Arrange
		const { automation, state } = fixture(t);
		state.definitions[0].object.text = `on: {workflow_run: {workflows: ${BUILDER_PATH}}}`;
		state.definitions[1].object.text = "on: pull_request";

		// Act
		await automation.prepare();

		// Assert
		assert.equal(state.outputs["artifact-ids"], "20");
	});
});
