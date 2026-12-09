import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { DistributionArtifacts } from "./DistributionArtifacts.js";
import { DistributionCommit } from "./DistributionCommit.js";
import { DistributionOptions } from "./DistributionOptions.js";
import { DistributionOutputs } from "./DistributionOutputs.js";
import { DistributionPackages } from "./DistributionPackages.js";
import { DistributionWorkflow } from "./DistributionWorkflow.js";

const GENERATED_BY = "Generated-by: ci-github-common/action-distributions";
const INLINE_COMMIT_BYTES = 20 * 1024 * 1024;

class ActionDistributions {
	constructor({
		github,
		context,
		core,
		options = DistributionOptions.environment(),
	}) {
		this.options = new DistributionOptions(options);
		this.github = github;
		this.context = context;
		this.core = core;
		this.repo = context.repo;
		this.outputs = new DistributionOutputs(github, this.repo, this.options);
		this.fullName = `${this.repo.owner}/${this.repo.repo}`;
	}

	async run(
		operation,
		{ artifactPath, workspace = process.env.GITHUB_WORKSPACE } = {},
	) {
		switch (operation) {
			case "discover": {
				const packages = await this.packages(this.context.sha);
				this.core.setOutput("working-directories", JSON.stringify(packages));
				return;
			}
			case "prepare-check":
				return this.prepare(await this.comparisonSource());
			case "check":
				return this.check(artifactPath, workspace);
			case "prepare-commit":
				return this.prepare();
			case "commit":
				return this.commit(artifactPath, workspace);
			default:
				throw new Error(`Unsupported distribution operation: ${operation}`);
		}
	}

	async packages(ref) {
		return new DistributionPackages(
			this.github,
			this.repo,
			this.options,
		).discover(ref);
	}

	async affectedPackages(pr) {
		assert(
			pr.changed_files <= 3000,
			"PR file list exceeds GitHub's supported limit",
		);
		// The writer's allowlist is always derived from the trusted base, never PR manifests.
		const packages = await this.packages(pr.base.sha);
		await this.outputs.resolve(pr.base.sha, packages);
		const files = await this.github.paginate(this.github.rest.pulls.listFiles, {
			...this.repo,
			pull_number: pr.number,
			per_page: 100,
		});
		return packages.filter((directory) =>
			files.some((file) =>
				[file.filename, file.previous_filename].some(
					(name) =>
						typeof name === "string" &&
						(directory === "." || name.startsWith(`${directory}/`)) &&
						!this.outputs.contains(directory, name),
				),
			),
		);
	}

	eligible(pr, sha, branch, actor) {
		return (
			pr.state === "open" &&
			this.options.author(pr, actor) &&
			pr.head.repo?.full_name === this.fullName &&
			pr.base.repo?.full_name === this.fullName &&
			pr.base.ref === this.context.payload.repository.default_branch &&
			pr.head.sha === sha &&
			pr.head.ref === branch
		);
	}

	async generatedHead(sha) {
		const { data } = await this.github.rest.repos.getCommit({
			...this.repo,
			ref: sha,
		});
		return data.commit.message.split(/\r?\n/).includes(GENERATED_BY);
	}

	async source() {
		if (this.context.eventName !== "workflow_run") return null;
		const event = this.context.payload.workflow_run;
		const { data: run } = await this.github.rest.actions.getWorkflowRun({
			...this.repo,
			run_id: event.id,
		});
		if (
			run.status !== "completed" ||
			!["success", "failure"].includes(run.conclusion) ||
			run.event !== "pull_request" ||
			run.head_repository?.full_name !== this.fullName ||
			!run.head_branch ||
			run.run_attempt !== event.run_attempt
		)
			return null;
		await new DistributionWorkflow(this.github, this.context).validate(run);
		const prs = await this.github.paginate(this.github.rest.pulls.list, {
			...this.repo,
			state: "open",
			head: `${this.repo.owner}:${run.head_branch}`,
			per_page: 100,
		});
		if (prs.length !== 1) return null;
		const { data: pr } = await this.github.rest.pulls.get({
			...this.repo,
			pull_number: prs[0].number,
		});
		if (
			!this.eligible(pr, run.head_sha, run.head_branch, run.actor) ||
			(await this.generatedHead(pr.head.sha))
		)
			return null;
		const packages = await this.affectedPackages(pr);
		return packages.length
			? { run, pr, packages, author: this.options.author(pr, run.actor) }
			: null;
	}

	async comparisonSource() {
		const { data: run } = await this.github.rest.actions.getWorkflowRunAttempt({
			...this.repo,
			run_id: this.context.runId,
			attempt_number: Number(process.env.GITHUB_RUN_ATTEMPT),
		});
		const sha = this.context.payload.pull_request?.head.sha ?? this.context.sha;
		const packages = await this.packages(sha);
		await this.outputs.resolve(sha, packages);
		return packages.length ? { run, sha, packages } : null;
	}

	async prepare(source) {
		if (source === undefined) source = await this.source();
		if (!source) return;
		const { run } = source;
		const artifacts = await this.github.paginate(
			this.github.rest.actions.listWorkflowRunArtifacts,
			{
				...this.repo,
				run_id: run.id,
				per_page: 100,
			},
		);
		const { data: attempt } =
			await this.github.rest.actions.getWorkflowRunAttempt({
				...this.repo,
				run_id: run.id,
				attempt_number: run.run_attempt,
			});
		const started = Date.parse(attempt.run_started_at);
		assert(Number.isFinite(started), "Missing run attempt start time");
		const matching = artifacts.filter(
			(artifact) =>
				artifact.name.startsWith(`${this.options.artifactName}-${run.id}-`) &&
				Date.parse(artifact.created_at) >= started,
		);
		assert(
			matching.length,
			"Missing build artifacts from this attempt; rerun all CI jobs",
		);
		assert.equal(
			new Set(matching.map(({ name }) => name)).size,
			matching.length,
			"Duplicate build artifact",
		);
		assert(
			matching.every((artifact) => !artifact.expired) &&
				matching.reduce(
					(bytes, artifact) => bytes + artifact.size_in_bytes,
					0,
				) <= this.options.maxBytes,
			"Artifact expired or too large",
		);
		this.core.setOutput(
			"artifact-ids",
			matching.map((artifact) => artifact.id).join(","),
		);
	}

	async changes(source, artifactPath, workspace) {
		const files = new DistributionArtifacts(this.options, this.outputs).read(
			artifactPath,
			workspace,
			source.packages,
		);
		const { data: tree } = await this.github.rest.git.getTree({
			...this.repo,
			tree_sha: source.sha ?? source.pr.head.sha,
			recursive: "1",
		});
		assert(!tree.truncated, "Cannot compare a truncated repository tree");
		const existing = new Map();
		for (const entry of tree.tree) {
			if (
				!source.packages.some((directory) =>
					this.outputs.contains(directory, entry.path),
				)
			)
				continue;
			assert(
				entry.type === "tree" ||
					(entry.type === "blob" && entry.mode === "100644"),
				"Unsupported distribution file mode",
			);
			if (entry.type === "blob") existing.set(entry.path, entry.sha);
		}
		const additions = files.filter((file) => {
			const bytes = Buffer.from(file.contents, "base64");
			const sha = createHash("sha1")
				.update(`blob ${bytes.length}\0`)
				.update(bytes)
				.digest("hex");
			return existing.get(file.path) !== sha;
		});
		const names = new Set(files.map((file) => file.path));
		const deletions = [...existing.keys()]
			.filter((name) => !names.has(name))
			.map((name) => ({ path: name }));
		return { additions, deletions };
	}

	async check(artifactPath, workspace) {
		const source = await this.comparisonSource();
		if (!source) return;
		const { additions, deletions } = await this.changes(
			source,
			artifactPath,
			workspace,
		);
		const changed = [...additions, ...deletions].map(({ path }) => path);
		assert(
			!changed.length,
			`Distributions are stale. Run the package build scripts and commit their output:\n${changed.join("\n")}`,
		);
		this.core.info("Committed distributions match the CI build.");
	}

	async commit(filename, workspace = process.env.GITHUB_WORKSPACE) {
		const source = await this.source();
		if (!source)
			return this.core.info(
				"PR is no longer eligible or its head changed; no commit.",
			);
		const fileChanges = await this.changes(source, filename, workspace);
		if (!fileChanges.additions.length && !fileChanges.deletions.length)
			return this.core.info("Distributions are already current.");
		const message = {
			headline: this.options.headline(source.author),
			body: GENERATED_BY,
		};
		if (Buffer.byteLength(JSON.stringify(fileChanges)) > INLINE_COMMIT_BYTES) {
			await new DistributionCommit(this.github, this.repo).create({
				branch: source.pr.head.ref,
				head: source.pr.head.sha,
				message,
				fileChanges,
			});
		} else
			await this.github.graphql(
				`mutation($input: CreateCommitOnBranchInput!) {
			createCommitOnBranch(input: $input) { commit { oid } }
		}`,
				{
					input: {
						branch: {
							repositoryNameWithOwner: this.fullName,
							branchName: source.pr.head.ref,
						},
						expectedHeadOid: source.pr.head.sha,
						message,
						fileChanges,
					},
				},
			);
		this.core.info("Committed regenerated distributions to the automation PR.");
	}
}

export { ActionDistributions, GENERATED_BY };
