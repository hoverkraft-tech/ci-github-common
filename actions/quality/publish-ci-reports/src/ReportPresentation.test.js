import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { createReportFixture } from "../tests/fixtures/report-fixture.js";

const { ReportPresentation } = await import(
	process.env.ACTION_ENTRYPOINT || "./index.js"
);

async function render(fixture, collection, options = {}) {
	fs.writeFileSync(
		path.join(fixture.directory, "collection.json"),
		JSON.stringify({
			checks: [],
			jobs: { checks: { result: "success" } },
			errors: [],
			sha: fixture.report.sha,
			reporters: {
				lint: ["annotations"],
				tests: ["annotations"],
				coverage: ["auto", "codecov", "comment"],
			},
			...collection,
		}),
	);
	const failures = [],
		outputs = {};
	await new ReportPresentation({
		core: {
			setOutput: (name, value) => {
				outputs[name] = value;
			},
			setFailed: (value) => failures.push(value),
		},
		context: {
			serverUrl: "https://github.com",
			repo: { owner: "org", repo: "repo" },
			runId: 1,
		},
	}).render({
		directory: fixture.directory,
		publicationDirectory: fixture.publicationDirectory,
		template: path.resolve(import.meta.dirname, "../report.md.hbs"),
		testSummary: "",
		steps: {},
		...options,
	});
	return {
		comment: fs.readFileSync(
			path.join(fixture.publicationDirectory, outputs["comment-file"]),
			"utf8",
		),
		summary: fs.readFileSync(
			path.join(fixture.publicationDirectory, outputs["summary-file"]),
			"utf8",
		),
		failures,
	};
}

describe("ReportPresentation", () => {
	it("separates report categories and keeps failures visible while escaping producer text", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const check = {
			...fixture.report,
			project: "packages/<script>|@team/`app`",
		};
		const checks = [
			{
				...check,
				reports: [
					{ kind: "test", summary: { tests: 1, passed: 1, failed: 0 } },
				],
			},
			{
				...check,
				reports: [
					{ kind: "test", summary: { tests: 2, passed: 1, failed: 1 } },
				],
			},
			{
				...fixture.report,
				name: "Biome",
				reports: [{ kind: "lint", issues: 0 }],
			},
		];

		// Act
		const { comment, summary, failures } = await render(
			fixture,
			{ checks, errors: ["Worker: Missing required test report."] },
			{
				steps: { lint: { outcome: "failure" } },
				testSummary: "Detailed test trace",
			},
		);

		// Assert
		const lint = comment.split("### Lint\n")[1].split("### Tests\n")[0];
		const tests = comment
			.split("### Tests\n")[1]
			.split("### Test coverage\n")[0];
		assert.match(tests, /\*\*2 passed\*\* · \*\*1 failed\*\*/);
		assert.match(tests, /Tests \(2 runs\).*❌ Failed/);
		assert.doesNotMatch(tests, /Biome|Lint findings/);
		assert.match(lint, /Biome/);
		assert.doesNotMatch(lint, /Tests \(2 runs\)/);
		assert.ok(
			comment.indexOf("Missing required test report") <
				comment.indexOf("<details>"),
		);
		assert.doesNotMatch(tests, /<details>/);
		assert.match(comment, /Publication step failed: lint/);
		assert.ok(
			comment.includes("packages/&lt;script&gt;\\|\\@team/&#x60;app&#x60;"),
		);
		assert.ok(!comment.includes("<script>"));
		assert.ok(summary.includes("Detailed test trace"));
		assert.ok(!comment.includes("Detailed test trace"));
		assert.equal(
			(comment.match(/<details>/g) || []).length,
			(comment.match(/<\/details>/g) || []).length,
		);
		assert.equal(failures.length, 1);
	});

	it("shows collected coverage alongside external uploads and retains each runtime's test totals", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const nativeDirectory = fixture.write("native", fixture.report);
		fs.writeFileSync(
			path.join(nativeDirectory, "summary.md"),
			"Super-Linter native details",
		);
		fs.mkdirSync(path.join(fixture.publicationDirectory, "coverage"));
		fs.writeFileSync(
			path.join(fixture.publicationDirectory, "coverage/Summary.json"),
			JSON.stringify({
				summary: {
					coveredlines: 3,
					coverablelines: 4,
					linecoverage: 75,
					totalbranches: 0,
				},
			}),
		);
		const checks = [
			...["24", "26"].map((runtime) => ({
				...fixture.report,
				variant: { runtime },
				reports: [
					{
						kind: "test",
						summary: { tests: 3, passed: 2, failed: 0, skipped: 1 },
					},
				],
			})),
			{
				...fixture.report,
				name: "Super-Linter",
				directory: nativeDirectory,
				reports: [{ kind: "lint", toolOwned: true, file: "summary.md" }],
			},
			{
				...fixture.report,
				reports: [{ kind: "coverage" }],
				coverage: { linecoverage: 75 },
			},
		];

		// Act
		const { comment, summary, failures } = await render(fixture, { checks });

		// Assert
		assert.match(
			comment,
			/\*\*4 passed\*\* · \*\*0 failed\*\* · \*\*2 skipped\*\*/,
		);
		assert.match(comment, /runtime: 24/);
		assert.match(comment, /runtime: 26/);
		assert.match(comment, /\*\*75% lines\*\*/);
		assert.match(
			comment,
			/Source: merged producer reports, calculated by ReportGenerator/,
		);
		assert.match(comment, /Configured uploads: \*\*Codecov\*\*/);
		assert.doesNotMatch(comment, /0% branches|Super-Linter native details/);
		assert.match(comment, /Super-Linter.*Native report/);
		assert.equal(summary.split("Super-Linter native details").length - 1, 1);
		assert.equal(failures.length, 0);

		// Coveralls keeps its coverage comment; Common still publishes tests and lint.
		const coveralls = await render(fixture, {
			checks,
			reporters: {
				lint: ["annotations"],
				tests: ["annotations"],
				coverage: ["auto", "coveralls"],
			},
		});
		assert.match(coveralls.comment, /\*\*4 passed\*\*/);
		assert.match(coveralls.comment, /### Lint/);
		assert.doesNotMatch(coveralls.comment, /### Test coverage|75%/);
		assert.match(coveralls.summary, /\*\*75% lines\*\*/);
	});

	it("shortens oversized comments without losing failure counts or the complete summary", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const checks = Array.from({ length: 400 }, (_, index) => ({
			...fixture.report,
			name: `Check ${index} ${"x".repeat(180)}`,
			reports: [{ kind: "test", summary: { tests: 1, passed: 0, failed: 1 } }],
		}));
		checks.push(
			...Array.from({ length: 30 }, (_, index) => ({
				...fixture.report,
				name: `Linter ${index}`,
				outcome: "failure",
				reports: [{ kind: "lint", issues: 1 }],
			})),
		);
		checks.push({
			...fixture.report,
			name: "Successful lint",
			reports: [{ kind: "lint", issues: 0 }],
		});

		// Act
		const { comment, summary, failures } = await render(fixture, {
			checks,
			jobs: { build: { result: "failure" } },
		});

		// Assert
		assert.ok(summary.length > 60000);
		assert.ok(comment.length < 60000);
		assert.match(comment, /\*\*400 failed\*\*/);
		assert.match(
			comment,
			/Passed checks: \*\*1\*\* · Need attention: \*\*30\*\*/,
		);
		assert.ok(
			comment.indexOf("**build**: failure") < comment.indexOf("### Lint"),
		);
		assert.equal(
			failures.length,
			0,
			"Producer failures belong to the completion gate, not publication",
		);
		assert.match(comment, /shortened to fit GitHub's limit/);
		assert.ok(summary.includes("Check 399"));
	});
});
