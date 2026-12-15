import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GENERATED_BY } from "./ActionDistributions.js";
import {
	WORKSPACE,
	PACKAGE,
	SHA,
	BRANCH,
	file,
	blob,
	fixture,
} from "../tests/fixtures/distribution.js";

describe("ActionDistributions", () => {
	it("commits additions, changes and deletions together with an atomic head guard", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);
		state.tree.tree = [
			blob(file("index.js", "old")),
			blob(file("licenses.txt")),
			blob(file("obsolete.js")),
			{ path: "README.md", type: "blob", mode: "100644", sha: SHA },
		];
		write([file("index.js"), file("licenses.txt"), file("chunk.js")]);

		// Act
		await automation.commit(filename, WORKSPACE);

		// Assert
		assert.deepEqual(state.commits, [
			{
				branch: { repositoryNameWithOwner: "owner/repo", branchName: BRANCH },
				expectedHeadOid: SHA,
				message: {
					headline: "build: regenerate action distributions [dependabot skip]",
					body: GENERATED_BY,
				},
				fileChanges: {
					additions: [file("chunk.js"), file("index.js")],
					deletions: [{ path: `${PACKAGE}/dist/obsolete.js` }],
				},
			},
		]);
		assert(state.reads.every((read) => read.ref === SHA));
	});

	it("unchanged distributions do not create a commit", async (t) => {
		// Arrange
		const { automation, state, filename, write } = fixture(t);
		state.tree.tree = [blob(file("index.js")), blob(file("licenses.txt"))];
		write();

		// Act
		await automation.commit(filename, WORKSPACE);

		// Assert
		assert.equal(state.commits.length, 0);
	});

	for (const [name, mutate] of [
		[
			"fork run",
			(s) => {
				s.run.head_repository.full_name = "fork/repo";
			},
		],
		[
			"human run",
			(s) => {
				s.run.actor.login = "human";
			},
		],
		[
			"cancelled run",
			(s) => {
				s.run.conclusion = "cancelled";
			},
		],
		[
			"non-PR run",
			(s) => {
				s.run.event = "push";
			},
		],
		[
			"old attempt",
			(s) => {
				s.run.run_attempt = 3;
			},
		],
		[
			"stale head",
			(s) => {
				s.pr.head.sha = "b".repeat(40);
			},
		],
		[
			"closed PR",
			(s) => {
				s.pr.state = "closed";
			},
		],
		[
			"human PR",
			(s) => {
				s.pr.user.login = "human";
			},
		],
		[
			"fork PR",
			(s) => {
				s.pr.head.repo.full_name = "fork/repo";
			},
		],
		[
			"different base",
			(s) => {
				s.pr.base.ref = "release";
			},
		],
		[
			"different branch",
			(s) => {
				s.pr.head.ref = "main";
			},
		],
		[
			"non-Dependabot branch",
			(s) => {
				s.run.head_branch = "main";
				s.pr.head.ref = "main";
			},
		],
		[
			"unrelated update",
			(s) => {
				s.files = [{ filename: "README.md" }];
			},
		],
	]) {
		it(`${name} cannot publish artifacts`, async (t) => {
			// Arrange
			const { automation, state, filename } = fixture(t);
			mutate(state);
			await automation.prepare();

			// Act
			await automation.commit(filename, WORKSPACE);

			// Assert
			assert.equal(state.outputs["artifact-ids"], undefined);
			assert.equal(state.commits.length, 0);
		});
	}
});
