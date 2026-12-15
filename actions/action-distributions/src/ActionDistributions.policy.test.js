import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GENERATED_BY } from "./ActionDistributions.js";
import { DistributionOptions } from "./DistributionOptions.js";
import {
	WORKSPACE,
	PACKAGE,
	SHA,
	encode,
	file,
	fixture,
} from "../tests/fixtures/distribution.js";

describe("ActionDistributions - policy", () => {
	for (const [name, options] of [
		["traversal", { workingDirectories: "../actions/example" }],
		["duplicates", { workingDirectories: `${PACKAGE}\n${PACKAGE}` }],
		["overlap", { workingDirectories: `${PACKAGE}\n${PACKAGE}/nested` }],
		["root overlap", { workingDirectories: `.\n${PACKAGE}` }],
		["absolute output", { outputDirectory: "/tmp/bundle" }],
		["unsafe output", { outputDirectory: "../.github" }],
		["unsafe required file", { requiredFiles: "../package.json" }],
		["npm flags", { buildScript: "--help" }],
		["shell command", { buildScript: "build && echo bad" }],
		["artifact traversal", { artifactName: "../bundle" }],
		["unknown preset", { pullRequestAuthors: '["unknown"]' }],
		["missing author ID", { pullRequestAuthors: '[{"login":"example[bot]"}]' }],
		["empty authors", { pullRequestAuthors: "[]" }],
		["multiline headline", { commitMessage: "build: bundles\n[skip ci]" }],
		[
			"multiline suffix",
			{
				pullRequestAuthors:
					'[{"login":"example","id":123,"commit-message-suffix":"\\nbody"}]',
			},
		],
	]) {
		it(`rejects ${name} workflow input`, () => {
			assert.throws(() => new DistributionOptions(options));
		});
	}

	const CUSTOM_AUTHOR = {
		login: "example[bot]",
		id: 123456,
		"branch-prefix": "updates/",
	};
	for (const author of [
		{
			login: "hoverkraft-bot[bot]",
			id: 128996893,
			"branch-prefix": "renovate/",
		},
		{ login: "renovate[bot]", id: 29139614, "branch-prefix": "renovate/" },
		CUSTOM_AUTHOR,
	]) {
		it(`${author.login} commits with its configured policy`, async (t) => {
			// Arrange
			const { automation, state, context, filename, write } = fixture(t, {
				pullRequestAuthors: JSON.stringify([
					"dependabot",
					"renovate",
					"hoverkraft",
					CUSTOM_AUTHOR,
				]),
				artifactName: "custom-bundle",
				commitMessage: "build: update bundles",
			});
			state.pr.user = { login: author.login, id: author.id };
			state.run.actor = structuredClone(state.pr.user);
			context.payload.sender = structuredClone(state.pr.user);
			state.pr.head.ref =
				state.run.head_branch = `${author["branch-prefix"]}example`;
			context.payload.pull_request = structuredClone(state.pr);
			state.workflow.path = state.run.path =
				".github/workflows/custom-build.yml";
			state.definitions[1].name = "custom-build.yml";
			state.artifacts[0].name = "custom-bundle-10-example";
			context.eventName = "workflow_run";

			// Act
			await automation.prepare();

			// Assert
			assert.equal(state.outputs["artifact-ids"], "20");
			write();
			await automation.commit(filename, WORKSPACE);
			assert.equal(state.commits[0].message.headline, "build: update bundles");
			assert.equal(state.commits[0].message.body, GENERATED_BY);
			state.message = `${state.commits[0].message.headline}\n\n${GENERATED_BY}`;
			state.outputs = {};
			context.eventName = "workflow_run";
			await automation.prepare();
			await automation.commit(filename, WORKSPACE);
			assert.equal(state.outputs["artifact-ids"], undefined);
			assert.equal(
				state.commits.length,
				1,
				"same-App generated commits cannot loop",
			);
		});
	}

	for (const target of ["author", "actor"]) {
		it(`rejects a matching login with the wrong ${target} ID`, async (t) => {
			// Arrange
			const { automation, state, context, filename } = fixture(t);
			if (target === "author") state.pr.user.id = 123;
			else {
				state.run.actor.id = 123;
				context.payload.sender.id = 123;
			}
			await automation.prepare();

			// Act
			await automation.commit(filename, WORKSPACE);

			// Assert
			assert.deepEqual(state.outputs, {});
			assert.equal(state.commits.length, 0);
		});
	}

	it("commits a root action with custom output and required files", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t, {
			workingDirectories: ".",
			outputDirectory: "lib/bundle",
			requiredFiles: "main.cjs\nNOTICE",
		});
		const files = [
			{ path: "lib/bundle/main.cjs", contents: encode("export default 42;") },
		];
		write(files);

		// Act and assert
		await assert.rejects(
			automation.commit(filename, WORKSPACE),
			/Missing required/,
		);
		files.push({ path: "lib/bundle/NOTICE", contents: encode("MIT") });
		write(files);
		await automation.commit(filename, WORKSPACE);
		assert.deepEqual(
			state.commits[0].fileChanges.additions.map((entry) => entry.path),
			["lib/bundle/NOTICE", "lib/bundle/main.cjs"],
		);
		state.files = [{ filename: "lib/bundle/main.cjs" }];
		assert.deepEqual(await automation.affectedPackages(state.pr), []);
	});

	it("an artifact cannot expand the trusted writer's output directory", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t, {
			outputDirectory: "bundle",
		});
		write();

		// Act and assert
		await assert.rejects(automation.commit(filename, WORKSPACE), /file count/);
		assert.equal(state.commits.length, 0);
	});

	it("an empty required-files input still requires output for each affected package", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t, {
			requiredFiles: "",
		});
		write([file("custom.cjs")]);

		// Act
		await automation.commit(filename, WORKSPACE);

		// Assert
		assert.equal(state.commits.length, 1);
		automation.options.directories.push("actions/other");
		state.files.push({ filename: "actions/other/package.json" });
		await assert.rejects(
			automation.commit(filename, WORKSPACE),
			/Missing required/,
		);
	});

	it("the action entrypoint prepares and commits the validated artifact", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);

		// Act
		await automation.run("prepare-commit");

		// Assert
		assert.equal(state.outputs["artifact-ids"], "20");
		write();
		await automation.run("commit", {
			artifactPath: filename,
			workspace: WORKSPACE,
		});
		assert.equal(state.commits.length, 1);
		assert.equal(state.commits[0].expectedHeadOid, SHA);
	});

	it("the action entrypoint skips publication for a writer completion", async (t) => {
		// Arrange
		const { automation, state, filename } = fixture(t);
		state.run.event = "workflow_run";
		await automation.run("prepare-commit");

		// Act
		await automation.run("commit", { artifactPath: filename });

		// Assert
		assert.deepEqual(state.outputs, {});
		assert.equal(state.commits.length, 0);
	});

	it("the action rejects unknown operations without executing dependency or writer code", async (t) => {
		// Arrange
		const { automation, state } = fixture(t);

		// Act and assert
		await assert.rejects(
			automation.run("unknown"),
			/Unsupported distribution operation/,
		);
		assert.deepEqual(state.reads, []);
		assert.deepEqual(state.commits, []);
	});
});
