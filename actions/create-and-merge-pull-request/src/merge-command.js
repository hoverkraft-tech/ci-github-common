const mergeMethodFlags = {
	merge: "--merge",
	rebase: "--rebase",
	squash: "--squash",
};

const parsePullRequestNumber = (pullNumberRaw) => {
	if (!/^[0-9]+$/.test(pullNumberRaw)) {
		throw new Error(`Invalid pull request number: ${pullNumberRaw}`);
	}

	return Number.parseInt(pullNumberRaw, 10);
};

export function mergeCommand(env, repository, autoMerge) {
	const mergeMethod = (env.MERGE_METHOD ?? "rebase").trim();
	const mergeCommitTitle = (env.PULL_REQUEST_TITLE ?? "").trim();
	const mergeCommitMessage = env.PULL_REQUEST_COMMIT_MESSAGE ?? "";
	const expectedHeadSha = (env.PULL_REQUEST_HEAD_SHA ?? "").trim();
	const bypassBranchProtection = env.BYPASS_BRANCH_PROTECTION ?? "true";

	if (!Object.hasOwn(mergeMethodFlags, mergeMethod)) {
		throw new Error(
			`Invalid merge method: ${mergeMethod}. Expected one of: ${Object.keys(mergeMethodFlags).join(", ")}`,
		);
	}

	if (!/^[a-f0-9]{40}$/.test(expectedHeadSha)) {
		throw new Error(
			"A valid pull request head SHA from the creation step is required.",
		);
	}

	if (!["true", "false"].includes(bypassBranchProtection)) {
		throw new Error("bypass-branch-protection must be true or false.");
	}

	const pullNumber = parsePullRequestNumber(env.PULL_REQUEST_NUMBER ?? "");
	const args = [
		"pr",
		"merge",
		"-R",
		repository,
		mergeMethodFlags[mergeMethod],
		"--match-head-commit",
		expectedHeadSha,
		String(pullNumber),
	];

	if (autoMerge) {
		args.push("--auto");
	} else if (bypassBranchProtection === "true") {
		args.push("--admin");
	}

	if (mergeMethod !== "rebase" && mergeCommitTitle) {
		args.push("--subject", mergeCommitTitle);
	}

	if (mergeMethod !== "rebase" && mergeCommitMessage.trim()) {
		args.push("--body", mergeCommitMessage);
	}

	return { args, expectedHeadSha, mergeMethod, pullNumber };
}
