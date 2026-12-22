import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { run } from "./index.js";

const headSha = "a".repeat(40);
const mergedSha = "b".repeat(40);
const mergedPullRequest = {
	state: "closed",
	merged: true,
	merge_commit_sha: mergedSha,
};
const expectedOutputs = {
	"merged-ref": "refs/heads/main",
	"merged-sha": mergedSha,
};

function scenario({
	autoMergeAllowed = false,
	isInMergeQueue = false,
	mergePolicy = {},
	env = {},
	mergeResult,
	pullRequest,
} = {}) {
	let merged = false;
	let elapsed = 0;
	const outputs = {};
	const get = mock.fn(async () => ({
		data: {
			mergeable: true,
			head: { sha: headSha },
			merged,
			base: { ref: "main" },
			merge_commit_sha: merged ? mergedSha : null,
			...pullRequest,
		},
	}));
	const getExecOutput = mock.fn(async () => {
		if (mergeResult) return mergeResult;
		merged = true;
		return { exitCode: 0, stdout: "Merged", stderr: "" };
	});
	const parameters = {
		github: {
			graphql: async () => ({
				repository: {
					autoMergeAllowed,
					pullRequest: { headRefOid: headSha, isInMergeQueue, ...mergePolicy },
				},
			}),
			rest: { pulls: { get } },
		},
		context: { repo: { owner: "example", repo: "repository" } },
		core: {
			debug: mock.fn(),
			info: mock.fn(),
			setOutput: (key, value) => {
				outputs[key] = value;
			},
		},
		exec: { getExecOutput },
		now: () => elapsed,
		sleep: mock.fn(async (ms) => {
			elapsed += ms;
		}),
		env: { PULL_REQUEST_NUMBER: "123", PULL_REQUEST_HEAD_SHA: headSha, ...env },
	};
	return { parameters, outputs, get, getExecOutput };
}

describe("create-and-merge-pull-request", () => {
	it("disabling bypass uses a normal merge and returns the verified merge outputs", async () => {
		// Arrange
		const setup = scenario({ env: { BYPASS_BRANCH_PROTECTION: "false" } });

		// Act
		await run(setup.parameters);
		const [command, args] = setup.getExecOutput.mock.calls[0].arguments;

		// Assert
		assert.equal(command, "gh");
		assert.deepEqual(args, [
			"pr",
			"merge",
			"-R",
			"example/repository",
			"--rebase",
			"--match-head-commit",
			headSha,
			"123",
		]);
		assert.deepEqual(setup.outputs, expectedOutputs);
	});

	for (const [status, autoMerge] of [
		["auto-merge", { merge_method: "squash" }],
		["the merge queue", null],
	]) {
		it(`waits for ${status} and returns the actual squash commit after review`, async () => {
			// Arrange
			const pullRequest = { state: "open", merge_commit_sha: "c".repeat(40) };
			const setup = scenario({
				autoMergeAllowed: true,
				env: { MERGE_METHOD: "squash" },
				pullRequest,
			});
			setup.getExecOutput.mock.mockImplementation(async () => {
				pullRequest.auto_merge = autoMerge;
				return { exitCode: 0 };
			});
			setup.parameters.sleep.mock.mockImplementationOnce(async () => {
				assert.deepEqual(setup.outputs, {});
				Object.assign(pullRequest, mergedPullRequest);
			});

			// Act
			await run(setup.parameters);
			const args = setup.getExecOutput.mock.calls[0].arguments[1];

			// Assert
			assert.ok(args.includes("--auto"));
			assert.ok(args.includes("--squash"));
			assert.ok(!args.includes("--admin"));
			assert.equal(args[args.indexOf("--match-head-commit") + 1], headSha);
			assert.equal(setup.getExecOutput.mock.callCount(), 1);
			assert.deepEqual(setup.outputs, expectedOutputs);
		});
	}

	it("respects an explicit opt-out of bypass when GitHub requires review", async () => {
		// Arrange
		const setup = scenario({
			autoMergeAllowed: true,
			mergePolicy: { reviewDecision: "REVIEW_REQUIRED" },
			env: { BYPASS_BRANCH_PROTECTION: "false" },
		});

		// Act
		await run(setup.parameters);

		// Assert
		const args = setup.getExecOutput.mock.calls[0].arguments[1];
		assert.ok(args.includes("--auto"));
		assert.ok(!args.includes("--admin"));
		assert.deepEqual(setup.outputs, expectedOutputs);
	});

	it("uses an authorized direct merge for a required review even if auto-merge is pending", async () => {
		// Arrange
		const setup = scenario({
			autoMergeAllowed: true,
			mergePolicy: {
				reviewDecision: "REVIEW_REQUIRED",
				statusCheckRollup: { state: "SUCCESS" },
			},
			pullRequest: { auto_merge: { merge_method: "squash" } },
			env: { MERGE_METHOD: "squash" },
		});

		// Act
		await run(setup.parameters);
		const args = setup.getExecOutput.mock.calls[0].arguments[1];

		// Assert
		assert.ok(args.includes("--admin"));
		assert.ok(!args.includes("--auto"));
		assert.ok(args.includes("--squash"));
		assert.equal(args[args.indexOf("--match-head-commit") + 1], headSha);
		assert.deepEqual(setup.outputs, expectedOutputs);
	});

	it("reports a denied review bypass instead of scheduling a merge that needs approval", async () => {
		// Arrange
		const setup = scenario({
			autoMergeAllowed: true,
			mergePolicy: { reviewDecision: "REVIEW_REQUIRED" },
			mergeResult: { exitCode: 1, stderr: "Review bypass denied" },
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /Review bypass denied/);
		assert.equal(setup.getExecOutput.mock.callCount(), 1);
		assert.ok(
			setup.getExecOutput.mock.calls[0].arguments[1].includes("--admin"),
		);
		assert.deepEqual(setup.outputs, {});
	});

	for (const [reason, mergePolicy] of [
		[
			"a required merge queue",
			{ reviewDecision: "REVIEW_REQUIRED", isMergeQueueEnabled: true },
		],
		["a request for changes", { reviewDecision: "CHANGES_REQUESTED" }],
	]) {
		it(`never bypasses ${reason}`, async () => {
			// Arrange
			const setup = scenario({
				autoMergeAllowed: true,
				mergePolicy,
			});

			// Act
			await run(setup.parameters);
			const args = setup.getExecOutput.mock.calls[0].arguments[1];

			// Assert
			assert.ok(args.includes("--auto"));
			assert.ok(!args.includes("--admin"));
		});
	}

	it("waits for checks before using the review exemption", async () => {
		// Arrange
		const statusCheckRollup = { state: "PENDING" };
		const setup = scenario({
			autoMergeAllowed: true,
			mergePolicy: { reviewDecision: "REVIEW_REQUIRED", statusCheckRollup },
		});
		setup.parameters.sleep.mock.mockImplementationOnce(async () => {
			assert.equal(setup.getExecOutput.mock.callCount(), 0);
			statusCheckRollup.state = "SUCCESS";
		});

		// Act
		await run(setup.parameters);

		// Assert
		assert.equal(setup.parameters.sleep.mock.callCount(), 1);
		assert.ok(
			setup.getExecOutput.mock.calls[0].arguments[1].includes("--admin"),
		);
		assert.deepEqual(setup.outputs, expectedOutputs);
	});

	it("refuses a review bypass when checks fail", async () => {
		// Arrange
		const setup = scenario({
			autoMergeAllowed: true,
			mergePolicy: {
				reviewDecision: "REVIEW_REQUIRED",
				statusCheckRollup: { state: "FAILURE" },
			},
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /checks failed/i);
		assert.equal(setup.getExecOutput.mock.callCount(), 0);
		assert.deepEqual(setup.outputs, {});
	});

	it("stops before merging when the repository auto-merge setting is unavailable", async () => {
		// Arrange
		const setup = scenario({ autoMergeAllowed: null });

		// Act and assert
		await assert.rejects(run(setup.parameters), /auto-merge setting/);
		assert.equal(setup.getExecOutput.mock.callCount(), 0);
	});

	for (const [status, options] of [
		["auto-merge", { pullRequest: { auto_merge: { merge_method: "rebase" } } }],
		["merge queue", { isInMergeQueue: true }],
	]) {
		it(`waits for an existing ${status} request without repeating it`, async () => {
			// Arrange
			const pullRequest = {
				state: "open",
				mergeable: null,
				...options.pullRequest,
			};
			const setup = scenario({
				autoMergeAllowed: true,
				...options,
				pullRequest,
			});
			setup.parameters.sleep.mock.mockImplementationOnce(async () => {
				Object.assign(pullRequest, mergedPullRequest);
			});

			// Act
			await run(setup.parameters);

			// Assert
			assert.equal(setup.getExecOutput.mock.callCount(), 0);
			assert.deepEqual(setup.outputs, expectedOutputs);
		});
	}

	it("rejects a head change during the wait for auto-merge", async () => {
		// Arrange
		const pullRequest = {
			state: "open",
			auto_merge: { merge_method: "rebase" },
		};
		const setup = scenario({ autoMergeAllowed: true, pullRequest });
		setup.parameters.sleep.mock.mockImplementationOnce(async () => {
			pullRequest.head = { sha: "c".repeat(40) };
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /head changed/);
		assert.deepEqual(setup.outputs, {});
	});

	it("branch protection failures never escalate to administrator merge", async () => {
		// Arrange
		const setup = scenario({ env: { BYPASS_BRANCH_PROTECTION: "false" } });
		setup.getExecOutput.mock.mockImplementation(async (_command, args) => {
			if (args.includes("--admin"))
				return { exitCode: 0, stdout: "Bypassed protection", stderr: "" };
			return {
				exitCode: 1,
				stdout: "",
				stderr: "Required reviews are missing",
			};
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /Required reviews are missing/);
		assert.equal(setup.getExecOutput.mock.callCount(), 1);
		assert.deepEqual(setup.outputs, {});
	});

	for (const bypass of [undefined, "true"]) {
		it(`preserves administrator merge with ${bypass === undefined ? "the default" : "explicit bypass"} and checks the expected head`, async () => {
			// Arrange
			const setup = scenario({ env: { BYPASS_BRANCH_PROTECTION: bypass } });

			// Act
			await run(setup.parameters);
			const args = setup.getExecOutput.mock.calls[0].arguments[1];

			// Assert
			assert.ok(args.includes("--admin"));
			assert.ok(!args.includes("--auto"));
			assert.equal(args[args.indexOf("--match-head-commit") + 1], headSha);
		});
	}

	it("refuses a head change before invoking the merge command", async () => {
		// Arrange
		const setup = scenario({ pullRequest: { head: { sha: "c".repeat(40) } } });

		// Act and assert
		await assert.rejects(run(setup.parameters), /head changed/);
		assert.equal(setup.getExecOutput.mock.callCount(), 0);
		assert.deepEqual(setup.outputs, {});
	});

	it("refuses to bypass review using checks for another commit", async () => {
		// Arrange
		const setup = scenario({
			mergePolicy: {
				headRefOid: "c".repeat(40),
				reviewDecision: "REVIEW_REQUIRED",
			},
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /head changed/);
		assert.equal(setup.getExecOutput.mock.callCount(), 0);
		assert.deepEqual(setup.outputs, {});
	});

	it("a head change during the merge command fails without retrying", async () => {
		// Arrange
		const setup = scenario();
		setup.getExecOutput.mock.mockImplementation(async (_command, args) => {
			assert.equal(args[args.indexOf("--match-head-commit") + 1], headSha);
			return { exitCode: 1, stdout: "", stderr: "Head commit does not match" };
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /Head commit does not match/);
		assert.equal(setup.getExecOutput.mock.callCount(), 1);
		assert.deepEqual(setup.outputs, {});
	});

	for (const [env, error] of [
		[{ BYPASS_BRANCH_PROTECTION: "yes" }, /bypass-branch-protection/],
		[{ PULL_REQUEST_HEAD_SHA: "" }, /head SHA/],
		[{ PULL_REQUEST_HEAD_SHA: "not-a-commit" }, /head SHA/],
		[{ PULL_REQUEST_NUMBER: "--admin" }, /pull request number/],
		[{ MERGE_METHOD: "unsupported" }, /Invalid merge method/],
		[{ MERGE_METHOD: "constructor" }, /Invalid merge method/],
	]) {
		it(`invalid merge input is rejected: ${JSON.stringify(env)}`, async () => {
			// Arrange
			const setup = scenario({ env });

			// Act and assert
			await assert.rejects(run(setup.parameters), error);
			assert.equal(setup.get.mock.callCount(), 0);
			assert.equal(setup.getExecOutput.mock.callCount(), 0);
		});
	}

	for (const method of ["merge", "squash"]) {
		it(`${method} preserves the supplied title and multiline message as arguments`, async () => {
			// Arrange
			const title = "docs: update references";
			const body = "Generated files\n\nLiteral $(not-a-shell-command)";
			const setup = scenario({
				env: {
					MERGE_METHOD: method,
					PULL_REQUEST_TITLE: title,
					PULL_REQUEST_COMMIT_MESSAGE: body,
				},
			});

			// Act
			await run(setup.parameters);
			const args = setup.getExecOutput.mock.calls[0].arguments[1];

			// Assert
			assert.ok(args.includes(`--${method}`));
			assert.equal(args[args.indexOf("--subject") + 1], title);
			assert.equal(args[args.indexOf("--body") + 1], body);
		});
	}

	it("waits for mergeability without changing the expected head", async () => {
		// Arrange
		const setup = scenario();
		setup.get.mock.mockImplementationOnce(async () => ({
			data: { mergeable: null, head: { sha: headSha } },
		}));

		// Act
		await run(setup.parameters);

		// Assert
		assert.deepEqual(
			setup.parameters.sleep.mock.calls.map((call) => call.arguments[0]),
			[1000],
		);
		assert.equal(setup.getExecOutput.mock.callCount(), 1);
	});

	it("retries a transient required-workflow error with the same merge guard", async () => {
		// Arrange
		const setup = scenario({ env: { BYPASS_BRANCH_PROTECTION: "false" } });
		setup.getExecOutput.mock.mockImplementationOnce(async () => ({
			exitCode: 1,
			stdout: "",
			stderr: "Required workflow is pending",
		}));

		// Act
		await run(setup.parameters);

		// Assert
		assert.equal(setup.getExecOutput.mock.callCount(), 2);
		for (const call of setup.getExecOutput.mock.calls) {
			const args = call.arguments[1];
			assert.equal(args[args.indexOf("--match-head-commit") + 1], headSha);
			assert.ok(!args.includes("--admin"));
		}
	});

	it("mergeability polling terminates without a merge when conflicts remain", async () => {
		// Arrange
		const setup = scenario({ pullRequest: { mergeable: false } });

		// Act and assert
		await assert.rejects(
			run(setup.parameters),
			/not mergeable after 10 attempts/,
		);
		assert.equal(setup.get.mock.callCount(), 10);
		assert.equal(setup.getExecOutput.mock.callCount(), 0);
	});

	it("fails if the pull request closes without merging", async () => {
		// Arrange
		const setup = scenario({
			autoMergeAllowed: true,
			pullRequest: { state: "closed" },
		});

		// Act and assert
		await assert.rejects(run(setup.parameters), /closed without merging/);
		assert.equal(setup.getExecOutput.mock.callCount(), 0);
		assert.deepEqual(setup.outputs, {});
	});

	for (const [description, pullRequest] of [
		["a queued request", { state: "open" }],
		[
			"a pending auto-merge",
			{ state: "open", auto_merge: { merge_method: "rebase" } },
		],
		["a merge with no commit SHA", { merged: true, merge_commit_sha: null }],
		[
			"a merge with no base ref",
			{ merged: true, base: {}, merge_commit_sha: mergedSha },
		],
	]) {
		it(`times out without either output for ${description}`, async () => {
			// Arrange
			const setup = scenario({
				autoMergeAllowed: true,
				pullRequest,
				mergeResult: { exitCode: 0, stdout: "Queued", stderr: "" },
			});

			// Act and assert
			await assert.rejects(run(setup.parameters), /timed out/i);
			assert.equal(setup.parameters.now(), 30 * 60 * 1000);
			assert.deepEqual(setup.outputs, {});
		});
	}
});
