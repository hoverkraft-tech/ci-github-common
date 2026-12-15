import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ActionDistributions } from "../../src/ActionDistributions.js";

const WORKSPACE = "/home/runner/work/repo/repo";
const STARTED = "2026-12-12T10:00:00Z";
const PACKAGE = "actions/example";
const SHA = "a".repeat(40);
const TRUSTED_SHA = "c".repeat(40);
const BUILDER_PATH = ".github/workflows/__pull-request-ci.yml";
const WRITER_PATH = ".github/workflows/__commit-action-distributions.yml";
const workflowFile = (path, text) => ({
	name: path.split("/").at(-1),
	mode: 0o100644,
	object: { text, isTruncated: false },
});
const BRANCH = "dependabot/npm/example";
const encode = (value) => Buffer.from(value).toString("base64");
const file = (name, contents = name) => ({
	path: `${PACKAGE}/dist/${name}`,
	contents: encode(contents),
});
const blob = (entry) => {
	const bytes = Buffer.from(entry.contents, "base64");
	return {
		path: entry.path,
		type: "blob",
		mode: "100644",
		sha: createHash("sha1")
			.update(`blob ${bytes.length}\0`)
			.update(bytes)
			.digest("hex"),
	};
};

function fixture(t, options = {}) {
	const temporary = fs.mkdtempSync(
		path.join(os.tmpdir(), "action-distributions-"),
	);
	t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
	const state = {
		message: "build(deps): update dependencies",
		pr: {
			number: 1,
			state: "open",
			user: { login: "dependabot[bot]", id: 49699333 },
			changed_files: 1,
			head: { sha: SHA, ref: BRANCH, repo: { full_name: "owner/repo" } },
			base: {
				ref: "main",
				sha: TRUSTED_SHA,
				repo: { full_name: "owner/repo" },
			},
		},
		writer: {
			id: 11,
			event: "workflow_run",
			head_sha: TRUSTED_SHA,
			path: WRITER_PATH,
		},
		definitions: [
			workflowFile(
				WRITER_PATH,
				"name: Writer\non:\n  workflow_run:\n    workflows: [Build]\n    types: [completed]",
			),
			workflowFile(BUILDER_PATH, "name: Build\non: pull_request"),
		],
		workflowReads: [],
		run: {
			path: BUILDER_PATH,
			id: 10,
			workflow_id: 3,
			run_attempt: 2,
			status: "completed",
			conclusion: "success",
			event: "pull_request",
			head_sha: SHA,
			head_branch: BRANCH,
			head_repository: { full_name: "owner/repo" },
			actor: { login: "dependabot[bot]", id: 49699333 },
		},
		workflow: { path: ".github/workflows/__pull-request-ci.yml" },
		files: [{ filename: `${PACKAGE}/package-lock.json` }],
		artifacts: [
			{
				id: 20,
				name: `${options.artifactName ?? "prepare-build"}-10-example`,
				created_at: "2026-12-12T10:01:00Z",
				expired: false,
				size_in_bytes: 300,
			},
		],
		tree: { truncated: false, tree: [] },
		baseTree: { truncated: false, tree: [] },
		treeReads: [],
		outputs: {},
		commits: [],
		reads: [],
	};
	const github = {
		rest: {
			repos: {
				getCommit: async (input) => {
					state.reads.push(input);
					return { data: { commit: { message: state.message } } };
				},
			},
			pulls: {
				get: async () => ({ data: state.pr }),
				list: async () => [state.pr],
				listFiles: async () => state.files,
			},
			actions: {
				getWorkflowRun: async ({ run_id }) => ({
					data: run_id === 11 ? state.writer : state.run,
				}),
				getWorkflow: async () => ({ data: state.workflow }),
				listWorkflowRunArtifacts: async () => state.artifacts,
				getWorkflowRunAttempt: async () => ({
					data: { ...state.run, run_started_at: STARTED },
				}),
			},
			git: {
				getTree: async (request) => {
					state.treeReads.push(request);
					return {
						data:
							request.tree_sha === TRUSTED_SHA ? state.baseTree : state.tree,
					};
				},
			},
		},
		paginate: async (method, input) => method(input),
		graphql: async (_query, variables) => {
			if (variables.expression) {
				state.workflowReads.push(variables);
				return { repository: { object: { entries: state.definitions } } };
			}
			state.commits.push(variables.input);
		},
	};
	const context = {
		repo: { owner: "owner", repo: "repo" },
		actor: "dependabot[bot]",
		runId: 11,
		sha: TRUSTED_SHA,
		eventName: "workflow_run",
		payload: {
			repository: { default_branch: "main" },
			sender: structuredClone(state.pr.user),
			workflow_run: { id: 10, run_attempt: 2 },
			pull_request: structuredClone(state.pr),
		},
	};
	const automation = new ActionDistributions({
		options: {
			workingDirectories: PACKAGE,
			...options,
		},
		github,
		context,
		core: {
			info() {},
			setOutput: (key, value) => {
				state.outputs[key] = value;
			},
		},
	});
	const filename = path.join(temporary, "incoming");
	fs.mkdirSync(filename);
	const write = (
		files = [file("index.js"), file("licenses.txt")],
		artifact = state.artifacts[0].name,
	) => {
		const target = path.join(filename, artifact);
		fs.rmSync(target, { recursive: true, force: true });
		fs.mkdirSync(target, { recursive: true });
		for (const file of files) {
			const dest = path.join(target, WORKSPACE.slice(1), file.path);
			fs.mkdirSync(path.dirname(dest), { recursive: true });
			fs.writeFileSync(dest, Buffer.from(file.contents, "base64"));
		}
	};
	return { automation, state, context, temporary, filename, write, github };
}

export {
	BRANCH,
	BUILDER_PATH,
	PACKAGE,
	SHA,
	TRUSTED_SHA,
	WORKSPACE,
	blob,
	encode,
	file,
	fixture,
	workflowFile,
};
