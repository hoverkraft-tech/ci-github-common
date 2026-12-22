import { setTimeout as delay } from "node:timers/promises";
import { mergeCommand, parsePullRequestNumber } from "./merge-command.js";

const maxAttempts = 10;
const mergeTimeoutMinutes = 30;

async function waitForMerge({ getPullRequest, pullNumber, sleep, now }) {
	const deadline = now() + mergeTimeoutMinutes * 60_000;
	let interval = 1000;
	while (true) {
		const pullRequest = await getPullRequest();
		if (
			pullRequest.merged === true &&
			pullRequest.base?.ref &&
			pullRequest.merge_commit_sha
		) {
			return pullRequest;
		}

		const remaining = deadline - now();
		if (remaining <= 0) {
			throw new Error(
				`Timed out after ${mergeTimeoutMinutes} minutes waiting for a verified merge of pull request #${pullNumber}. Check its reviews, checks and merge queue.`,
			);
		}
		await sleep(Math.min(interval, remaining));
		interval = Math.min(2 * interval, 30_000);
	}
}

export async function run({
	github,
	context,
	core,
	exec,
	env = process.env,
	sleep = delay,
	now = Date.now,
}) {
	const pullNumber = parsePullRequestNumber(env.PULL_REQUEST_NUMBER);
	const repository = `${context.repo.owner}/${context.repo.repo}`;
	const { repository: settings } = await github.graphql(
		`query($owner: String!, $repo: String!, $number: Int!) {
			repository(owner: $owner, name: $repo) {
				autoMergeAllowed
				pullRequest(number: $number) { isInMergeQueue }
			}
		}`,
		{ ...context.repo, number: pullNumber },
	);
	const autoMerge = settings?.autoMergeAllowed;
	if (typeof autoMerge !== "boolean") {
		throw new Error(
			`Cannot determine the auto-merge setting for ${repository}.`,
		);
	}

	const { args, expectedHeadSha, mergeMethod } = mergeCommand(env, {
		repository,
		pullNumber,
		autoMerge,
	});

	const getPullRequest = async () => {
		const { data: pullRequest } = await github.rest.pulls.get({
			...context.repo,
			pull_number: pullNumber,
		});
		if (pullRequest.head?.sha !== expectedHeadSha) {
			throw new Error(
				`Pull request #${pullNumber} head changed after creation.`,
			);
		}
		if (pullRequest.state === "closed" && !pullRequest.merged) {
			throw new Error(`Pull request #${pullNumber} closed without merging.`);
		}
		return pullRequest;
	};

	const tryMerge = async (attempt) => {
		const { exitCode, stdout, stderr } = await exec.getExecOutput("gh", args, {
			env,
			ignoreReturnCode: true,
			silent: true,
		});
		if (exitCode === 0) return true;

		const message = [stdout, stderr].filter(Boolean).join("\n").trim();
		if (attempt < maxAttempts && message.includes("Required workflow"))
			return false;
		throw new Error(`Failed to merge pull request #${pullNumber}: ${message}`);
	};

	const ensureMergeRequested = async () => {
		for (let attempt = 1; attempt <= maxAttempts; attempt++) {
			const pr = await getPullRequest();
			if (
				pr.merged ||
				settings.pullRequest?.isInMergeQueue ||
				(autoMerge && pr.auto_merge?.merge_method === mergeMethod)
			) {
				return;
			}

			if (pr.mergeable === true && (await tryMerge(attempt))) return;
			if (attempt === maxAttempts) {
				throw new Error(
					`Pull request #${pullNumber} is not mergeable after ${maxAttempts} attempts (${pr.mergeable_state ?? "unknown"}).`,
				);
			}

			const retryDelay = Math.min(1000 * 2 ** (attempt - 1), 10_000);
			core.debug(
				`Retrying merge of pull request #${pullNumber} in ${retryDelay}ms...`,
			);
			await sleep(retryDelay);
		}
	};

	await ensureMergeRequested();
	core.info(
		`Waiting for GitHub to confirm the merge of pull request #${pullNumber}.`,
	);
	const merged = await waitForMerge({
		getPullRequest,
		pullNumber,
		sleep,
		now,
	});
	core.setOutput("merged-ref", `refs/heads/${merged.base.ref}`);
	core.setOutput("merged-sha", merged.merge_commit_sha);
}
