import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { createReportFixture } from "../tests/fixtures/report-fixture.js";

const { CollectReports } = await import(
	process.env.ACTION_ENTRYPOINT || "./index.js"
);

describe("CollectReports", () => {
	for (const [scenario, coverage, native, repository, expectedComment] of [
		[
			"external coverage with default reporters",
			"auto\ncodecov",
			false,
			"org/repo",
			true,
		],
		[
			"explicit external coverage and comment",
			"coveralls\ncomment",
			false,
			"org/repo",
			true,
		],
		["native GitHub coverage", "auto", true, "org/repo", true],
		["no coverage reports", "", false, "org/repo", true],
		["read-only fork", "auto", false, "fork/repo", false],
	]) {
		it(`keeps comment delivery independent from ${scenario}`, async (t) => {
			// Arrange
			const fixture = createReportFixture(t);
			const report = coverage
				? {
						...fixture.report,
						coverage: { coverablelines: 1 },
						reports: [{ kind: "coverage", language: "JavaScript" }],
					}
				: fixture.report;
			const source = fixture.write("source", report);
			if (coverage) {
				fs.mkdirSync(path.join(source, "coverage"));
				fs.writeFileSync(
					path.join(source, "coverage/Cobertura.xml"),
					'<coverage line-rate="1"/>',
				);
			}
			const outputs = {};
			let calls = 0;
			const action = new CollectReports({
				core: {
					info() {},
					setOutput: (key, value) => {
						outputs[key] = value;
					},
				},
				github: {
					request: async () => {
						calls++;
						if (!native)
							throw Object.assign(new Error("Unavailable"), { status: 404 });
					},
				},
				context: {
					runId: 1,
					repo: { owner: "org", repo: "repo" },
					workflow: "CI",
					payload: {
						pull_request: {
							number: 2,
							head: {
								sha: fixture.report.sha,
								repo: { full_name: repository },
							},
						},
					},
				},
			});

			// Act
			await action.collect({
				directory: fixture.directory,
				lint: "annotations",
				tests: "annotations",
				coverage,
				jobResults: '{"tests":{"result":"success"}}',
			});

			// Assert
			assert.equal(outputs.comment, expectedComment);
			assert.equal(outputs.native, native);
			if (repository === "fork/repo") assert.equal(calls, 0);
		});
	}

	it("rejects unknown reporters", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		fixture.write("source", fixture.report);
		const action = new CollectReports({
			core: {},
			context: { runId: 1, sha: fixture.report.sha, payload: {} },
		});

		// Act
		const result = action.collect({
			directory: fixture.directory,
			lint: "typo",
			tests: "",
			coverage: "",
			jobResults: "{}",
		});

		// Assert
		await assert.rejects(result, /Supported reporters/);
	});
});
