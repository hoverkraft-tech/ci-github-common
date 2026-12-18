import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { parse } from "yaml";

const workflow = parse(
	fs.readFileSync(
		new URL(
			"../../../../.github/workflows/publish-ci-reports.yml",
			import.meta.url,
		),
		"utf8",
	),
);
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const script = (job, id) =>
	new AsyncFunction(
		"context",
		"github",
		"core",
		"process",
		"require",
		workflow.jobs[job].steps.find((step) => step.id === id).with.script,
	);

describe("publish-ci-reports workflow", () => {
	describe("publication freshness", () => {
		for (const [scenario, state, expected] of [
			["current PR", {}, true],
			["superseded attempt", { attempt: 2 }, false],
			["superseded commit", { sha: "b".repeat(40) }, false],
			["closed PR", { status: "closed" }, false],
			["fork PR", { repository: "fork/repo" }, false],
			["branch run", { branch: true }, true],
		]) {
			it(scenario, async () => {
				// Arrange
				const context = {
					repo: { owner: "org", repo: "repo" },
					runId: 1,
					payload: state.branch
						? {}
						: {
								pull_request: {
									number: 1,
									head: {
										sha: "a".repeat(40),
										repo: { full_name: state.repository || "org/repo" },
									},
								},
							},
				};
				const github = {
					rest: {
						pulls: {
							get: async () => ({
								data: {
									state: state.status || "open",
									head: { sha: state.sha || "a".repeat(40) },
								},
							}),
						},
						actions: {
							getWorkflowRun: async () => ({
								data: { run_attempt: state.attempt || 1 },
							}),
						},
					},
				};
				const current = script("coverage", "current");

				// Act
				const result = await current(
					context,
					github,
					{},
					{ env: { GITHUB_RUN_ATTEMPT: "1" } },
				);

				// Assert
				assert.equal(result, expected);
			});
		}
	});

	describe("final summary", () => {
		for (const [
			scenario,
			coverage,
			preparation,
			missingComment,
			notice,
			large,
		] of [
			[
				"failed upload",
				"failure",
				"success",
				false,
				"One or more coverage uploads failed.",
			],
			["successful upload", "success", "success", false, ""],
			["no upload selected", "skipped", "success", false, ""],
			[
				"failed upload with a large summary",
				"failure",
				"success",
				false,
				"One or more coverage uploads failed.",
				true,
			],
			[
				"failed comment rendering",
				"skipped",
				"failure",
				true,
				"Report preparation failed.",
			],
		]) {
			it(`preserves the summary after ${scenario}`, async (t) => {
				// Arrange
				const directory = fs.mkdtempSync(
					path.join(os.tmpdir(), "publication-workflow-"),
				);
				t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
				const summary = path.join(directory, "summary.md");
				const comment = missingComment
					? directory
					: path.join(directory, "comment.md");
				const body = `## CI report\n${large ? "✓".repeat(50000) : ""}`;
				fs.writeFileSync(summary, body);
				if (!missingComment) fs.writeFileSync(comment, "## CI report\n");
				const env = {
					SUMMARY_FILE: summary,
					COMMENT_FILE: comment,
					PREPARATION_RESULT: preparation,
					COVERAGE_RESULT: coverage,
				};
				const context = {
					serverUrl: "https://github.com",
					repo: { owner: "org", repo: "repo" },
					runId: 1,
				};
				const failures = [],
					outputs = {};
				let published;
				const core = {
					setOutput: (name, value) => {
						outputs[name] = value;
					},
					setFailed: (message) => failures.push(message),
					summary: {
						addRaw(markdown) {
							published = markdown;
							return this;
						},
						async write() {},
					},
				};
				const publish = script("publish", "summary");

				// Act
				await publish(
					context,
					{},
					core,
					{ env },
					createRequire(import.meta.url),
				);

				// Assert
				if (large) {
					assert.ok(outputs.markdown.includes(notice));
					assert.match(outputs.markdown, /View the full Actions summary/);
					assert.ok(Buffer.byteLength(outputs.markdown) < 1000);
					assert.ok(published.endsWith(body));
				} else assert.equal(outputs.markdown, published);
				assert.equal(published, fs.readFileSync(summary, "utf8"));
				if (!missingComment)
					assert.equal(
						fs.readFileSync(comment, "utf8"),
						published.replace(body, "## CI report\n"),
					);
				if (notice) {
					assert.ok(published.startsWith("> [!WARNING]\n"));
					assert.ok(published.includes(notice));
					assert.ok(
						published.includes("https://github.com/org/repo/actions/runs/1"),
					);
				} else assert.equal(published, "## CI report\n");
				assert.deepEqual(failures, notice ? [notice] : []);
			});
		}
	});
});
