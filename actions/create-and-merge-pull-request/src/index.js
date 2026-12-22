import { setTimeout as delay } from "node:timers/promises";
import {
	mergeCommand,
	mergeMode,
	parsePullRequestNumber,
} from "./merge-command.js";

const maxAttempts = 10;
const mergeTimeoutMinutes = 30;

async function waitForMerge({
	getPullRequest,
	requestMerge,
	pullNumber,
	sleep,
	now,
}) {
	const deadline = now() + mergeTimeoutMinutes * 60_000;
	let interval = 1000;
	let requested = false;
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
		if (!requested && !pullRequest.merged) {
			requested = await requestMerge(pullRequest);
			if (requested) continue;
		}
		await sleep(Math.min(interval, remaining));
		interval = Math.min(2 * interval, 30_000);
	}
}

async function mergePolicy(github, repo, number, bypass) {
	const { repository } = await github.graphql(
		`query($owner: String!, $repo: String!, $number: Int!, $bypass: Boolean!) {
			repository(owner: $owner, name: $repo) {
				autoMergeAllowed
				pullRequest(number: $number) {
					headRefOid
					isInMergeQueue
					isMergeQueueEnabled
					reviewDecision
					statusCheckRollup @include(if: $bypass) { state }
				}
			}
		}`,
		{ ...repo, number, bypass },
	);
	if (
		typeof repository?.autoMergeAllowed !== "boolean" ||
		!repository.pullRequest
	) {
		throw new Error(
			`Cannot determine the auto-merge setting for ${repo.owner}/${repo.repo}.`,
		);
	}
	return repository;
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
	const { args, expectedHeadSha, mergeMethod, bypass } = mergeCommand(env, {
		repository,
		pullNumber,
	});

	const verifyHead = (sha) => {
		if (sha !== expectedHeadSha) {
			throw new Error(
				`Pull request #${pullNumber} head changed after creation.`,
			);
		}
	};

	const getPullRequest = async () => {
		const { data: pullRequest } = await github.rest.pulls.get({
			...context.repo,
			pull_number: pullNumber,
		});
		verifyHead(pullRequest.head?.sha);
		if (pullRequest.state === "closed" && !pullRequest.merged) {
			throw new Error(`Pull request #${pullNumber} closed without merging.`);
		}
		return pullRequest;
	};

	let attempts = 0;
	const requestMerge = async (pr) => {
		const policy = await mergePolicy(github, context.repo, pullNumber, bypass);
		const { pullRequest } = policy;
		verifyHead(pullRequest.headRefOid);
		if (pullRequest.isInMergeQueue) return true;

		const mode = mergeMode(policy, bypass);
		if (mode === "--auto" && pr.auto_merge?.merge_method === mergeMethod)
			return true;

		const checks = pullRequest.statusCheckRollup?.state;
		if (mode === "--admin" && checks && checks !== "SUCCESS") {
			if (checks === "PENDING" || checks === "EXPECTED") return false;
			throw new Error(
				`Checks failed on pull request #${pullNumber}. Refusing to bypass them.`,
			);
		}

		attempts++;
		if (pr.mergeable !== true) {
			if (attempts < maxAttempts) return false;
			throw new Error(
				`Pull request #${pullNumber} is not mergeable after ${maxAttempts} attempts (${pr.mergeable_state ?? "unknown"}).`,
			);
		}
		const { exitCode, stdout, stderr } = await exec.getExecOutput(
			"gh",
			mode ? [...args, mode] : args,
			{
				env,
				ignoreReturnCode: true,
				silent: true,
			},
		);
		if (exitCode === 0) return true;

		const message = [stdout, stderr].filter(Boolean).join("\n").trim();
		if (attempts < maxAttempts && message.includes("Required workflow"))
			return false;
		throw new Error(`Failed to merge pull request #${pullNumber}: ${message}`);
	};

	core.info(
		`Waiting for GitHub to confirm the merge of pull request #${pullNumber}.`,
	);
	const merged = await waitForMerge({
		getPullRequest,
		requestMerge,
		pullNumber,
		sleep,
		now,
	});
	core.setOutput("merged-ref", `refs/heads/${merged.base.ref}`);
	core.setOutput("merged-sha", merged.merge_commit_sha);
}
