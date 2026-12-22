import { setTimeout as delay } from "node:timers/promises";
import { mergeCommand } from "./merge-command.js";

export async function run({
	github,
	context,
	core,
	exec,
	env = process.env,
	sleep = delay,
}) {
	const maxAttempts = 10;
	const requiredWorkflowsError = "Required workflow";
	const repository = `${context.repo.owner}/${context.repo.repo}`;
	const { repository: settings } = await github.graphql(
		"query($owner: String!, $repo: String!) { repository(owner: $owner, name: $repo) { autoMergeAllowed } }",
		context.repo,
	);
	const autoMerge = settings?.autoMergeAllowed;
	if (typeof autoMerge !== "boolean") {
		throw new Error(
			`Cannot determine the auto-merge setting for ${repository}.`,
		);
	}

	const { args, expectedHeadSha, mergeMethod, pullNumber } = mergeCommand(
		env,
		repository,
		autoMerge,
	);
	const getRetryDelayMs = (attempt) => Math.min(1000 * 2 ** attempt, 10000);

	const waitFor = async ({
		run,
		isComplete,
		shouldRetry = () => true,
		onAttempt = () => {},
		getRetryMessage,
		getFailureMessage,
		getTimeoutMessage,
	}) => {
		for (let attempt = 0; attempt < maxAttempts; attempt++) {
			const result = await run();

			onAttempt(result);

			if (isComplete(result)) {
				return result;
			}

			if (!shouldRetry(result)) {
				throw new Error(getFailureMessage(result));
			}

			const retryDelayMs = getRetryDelayMs(attempt);
			core.debug(getRetryMessage(result, retryDelayMs));
			await sleep(retryDelayMs);
		}

		throw new Error(getTimeoutMessage());
	};

	const getPullRequest = async () => {
		const { data: pullRequest } = await github.rest.pulls.get({
			owner: context.repo.owner,
			repo: context.repo.repo,
			pull_number: pullNumber,
		});

		if (pullRequest.head?.sha !== expectedHeadSha) {
			throw new Error(
				`Pull request #${pullNumber} head changed after creation.`,
			);
		}
		return pullRequest;
	};

	const pendingAutoMerge = (pullRequest) =>
		autoMerge &&
		pullRequest.state === "open" &&
		pullRequest.auto_merge?.merge_method === mergeMethod;

	const waitForMergeablePullRequest = () =>
		waitFor({
			run: getPullRequest,
			isComplete: (pullRequest) =>
				pendingAutoMerge(pullRequest) || pullRequest.mergeable === true,
			getRetryMessage: (pullRequest, retryDelayMs) =>
				`Pull request mergeability is ${pullRequest.mergeable_state}. Retrying in ${retryDelayMs}ms...`,
			getFailureMessage: () =>
				`Pull request #${pullNumber} cannot be retried because it is not mergeable.`,
			getTimeoutMessage: () =>
				`Pull request #${pullNumber} is not mergeable after ${maxAttempts} attempts`,
		});

	const mergePullRequest = async () => {
		core.debug(
			`Merging pull request #${pullNumber} for repository ${repository} with method ${mergeMethod}...`,
		);

		const { exitCode, stdout, stderr } = await exec.getExecOutput("gh", args, {
			env,
			ignoreReturnCode: true,
			silent: true,
		});

		return {
			mergeExitCode: exitCode,
			mergeOutputs: [stdout, stderr].filter(Boolean).join("\n").trim(),
		};
	};

	const verifyMerge = async (mergeOutputs) => {
		const pullRequest = await waitFor({
			run: getPullRequest,
			isComplete: (currentPullRequest) =>
				pendingAutoMerge(currentPullRequest) ||
				Boolean(
					currentPullRequest.merged &&
						currentPullRequest.base.ref &&
						currentPullRequest.merge_commit_sha,
				),
			getRetryMessage: (_pullRequest, retryDelayMs) =>
				`Pull request merge has not been reflected by the REST API yet, retrying in ${retryDelayMs}ms...`,
			getFailureMessage: () =>
				`Pull request merge verification stopped before completion: ${mergeOutputs}`,
			getTimeoutMessage: () =>
				`Pull request merge command timed out while waiting for REST API verification: ${mergeOutputs}`,
		});

		if (!pullRequest.merged) {
			core.info(`Auto-merge is enabled for pull request #${pullNumber}.`);
			return;
		}
		core.setOutput("merged-ref", `refs/heads/${pullRequest.base.ref}`);
		core.setOutput("merged-sha", pullRequest.merge_commit_sha);
	};

	if (pendingAutoMerge(await waitForMergeablePullRequest())) {
		core.info(`Auto-merge is already enabled for pull request #${pullNumber}.`);
		return;
	}

	const { mergeOutputs } = await waitFor({
		run: mergePullRequest,
		isComplete: ({ mergeExitCode }) => mergeExitCode === 0,
		shouldRetry: ({ mergeOutputs }) =>
			mergeOutputs.includes(requiredWorkflowsError),
		onAttempt: ({ mergeExitCode, mergeOutputs }) => {
			core.debug(`Merge outputs: ${mergeOutputs}`);
			core.debug(`Merge exit code: ${mergeExitCode}`);
		},
		getRetryMessage: (_result, retryDelayMs) =>
			`Pull request is not mergeable yet because some of required workflow check issues, retrying in ${retryDelayMs}ms...`,
		getFailureMessage: ({ mergeOutputs }) =>
			`Failed to merge pull request: ${mergeOutputs}`,
		getTimeoutMessage: () =>
			`Failed to merge pull request after ${maxAttempts} attempts`,
	});

	await verifyMerge(mergeOutputs);
}
