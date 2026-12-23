import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { createReportFixture } from "../tests/fixtures/report-fixture.js";
import { ReportPresentation } from "./ReportPresentation.js";

async function render(fixture, collection, options = {}) {
	fs.writeFileSync(
		path.join(fixture.directory, "collection.json"),
		JSON.stringify({
			checks: [],
			jobs: { checks: { result: "success" } },
			errors: [],
			sha: fixture.report.sha,
			reporters,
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

const reporters = {
	lint: ["annotations", "comment"],
	tests: ["annotations", "comment"],
	coverage: ["auto"],
};

function writeCoverage(fixture, summary, lineStatus) {
	const directory = path.join(fixture.publicationDirectory, "coverage");
	fs.mkdirSync(directory);
	fs.writeFileSync(
		path.join(directory, "Summary.json"),
		JSON.stringify({ summary }),
	);
	fs.writeFileSync(
		path.join(directory, "coverage.cjson"),
		JSON.stringify([
			{ FilePath: "./src/source.js", LineCoverageStatus: lineStatus },
			{ FilePath: "./src/covered.js", LineCoverageStatus: { 1: 0 } },
		]),
	);
}

function testCheck(fixture) {
	const directory = fixture.write("failures", fixture.report);
	const tests = [
		{
			status: "failed",
			name: "rejects duplicates",
			suite: ["Collection"],
			filePath: "src/a (1).js",
			line: 62,
			message: "Expected an exception",
			trace: "Detailed test trace\n</pre></details><ScRiPt>",
			duration: 12,
		},
		{ status: "passed", name: "should recover", flaky: true },
		{ status: "skipped", name: "slow scenario" },
	];
	fs.writeFileSync(
		path.join(directory, "test.json"),
		JSON.stringify({ results: { tests } }),
	);
	return {
		...fixture.report,
		directory,
		reports: [
			{
				kind: "test",
				file: "test.json",
				summary: { tests: 3, passed: 1, failed: 1, skipped: 1 },
			},
		],
	};
}

function lintCheck(fixture, output) {
	return {
		...fixture.report,
		name: "Super-Linter",
		outcome: "failure",
		reports: [
			{
				kind: "lint",
				toolOwned: true,
				validators: [
					{ name: "YAML", failed: false },
					{ name: "NATURAL_LANGUAGE", failed: true, output },
				],
			},
		],
	};
}

describe("ReportPresentation", () => {
	it("shows command outcomes without inventing diagnostics or test counts", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const checks = [
			{ ...fixture.report, name: "Composer validation", kinds: ["lint"] },
			{
				...fixture.report,
				name: "Ratchet",
				kinds: ["lint"],
				outcome: "failure",
			},
			{ ...fixture.report, name: "Smoke checks", kinds: ["test"] },
		];

		// Act
		const { comment, summary, failures } = await render(fixture, { checks });

		// Assert
		for (const body of [comment, summary]) {
			assert.match(body, /Lint .*Needs attention \(1\)/);
			assert.ok(
				body.includes(
					"[View logs](https://github.com/org/repo/actions/runs/1)",
				),
			);
			assert.match(body, /Ratchet .*❌ Failed \| - \|/);
			assert.match(body, /Composer validation .*✅ Passed \| - \|/);
			assert.match(body, /Smoke checks .*✅ Passed \| - \| - \| - \|/);
			assert.doesNotMatch(body, /0 passed|No structured results received/);
		}
		assert.deepEqual(failures, []);
	});

	it("keeps failures visible, separates categories and escapes untrusted diagnostics", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const check = {
			...testCheck(fixture),
			project: "packages/<script>|@team/`app`",
		};
		const checks = [
			{
				...check,
				reports: [{ kind: "test", summary: { tests: 1, passed: 1 } }],
			},
			check,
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
			{ steps: { lint: { outcome: "failure" } } },
		);

		// Assert
		const [lint, tests] = comment.split("### Lint\n")[1].split("### Tests\n");
		assert.match(
			comment,
			/\*\*2 passed\*\* · \*\*1 failed\*\* · \*\*1 skipped\*\*/,
		);
		assert.match(tests, /Tests \(2 runs\).*❌ Failed/);
		assert.doesNotMatch(tests, /Biome|Lint findings/);
		assert.match(lint, /Biome/);
		assert.doesNotMatch(lint, /Tests \(2 runs\)/);
		assert.ok(
			comment.indexOf("Missing required test report") <
				comment.indexOf("<details>"),
		);
		assert.match(comment, /Publication step failed: lint/);
		assert.ok(
			comment.includes(
				"packages/&lt;script&gt;&#124;&#64;team/&#x60;app&#x60;",
			),
		);
		assert.doesNotMatch(comment, /<\/details>\s*<\/details>/);
		assert.match(
			comment,
			/<summary>❌ Tests · Collection › rejects duplicates.*runtime: 24<\/summary>/,
		);
		assert.ok(
			comment.includes(
				"Expected an exception\nDetailed test trace\n&lt;/pre&gt;&lt;/details&gt;&lt;ScRiPt&gt;",
			),
		);
		assert.ok(
			comment.includes(`/blob/${fixture.report.sha}/src/a%20%281%29.js#L62`),
		);
		assert.match(tests, /Flaky tests · 1/);
		assert.match(tests, /Skipped tests · 1/);
		assert.ok(summary.includes("Detailed test trace"));
		assert.equal(
			(comment.match(/<details>/g) || []).length,
			(comment.match(/<\/details>/g) || []).length,
		);
		assert.equal(failures.length, 1);
	});

	it("keeps diagnostics in Actions when a category opts out of comments", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const checks = [testCheck(fixture), lintCheck(fixture, "incorrect term")];

		// Act
		const { comment, summary } = await render(fixture, {
			checks,
			reporters: { ...reporters, tests: ["annotations"], lint: [] },
		});

		// Assert
		assert.doesNotMatch(
			comment,
			/Detailed test trace|should recover|incorrect term/,
		);
		assert.match(summary, /Detailed test trace/);
		assert.match(summary, /incorrect term/);
		assert.match(comment, /1 failed/);
	});

	it("shows Reviewdog errors with source links and escapes summary-only lint reports", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const directory = fixture.write("lint", fixture.report);
		fs.writeFileSync(
			path.join(directory, "lint.json"),
			JSON.stringify({
				diagnostics: [
					{
						severity: "ERROR",
						code: { value: "no-undef" },
						message: "x is undefined",
						location: { path: "src/app.js", range: { start: { line: 42 } } },
					},
					{
						severity: "WARNING",
						message: "unused import",
						location: { path: "../outside.js" },
					},
				],
			}),
		);
		fs.writeFileSync(
			path.join(directory, "lint.md"),
			"<details>failure</details>",
		);
		const checks = [
			{
				...fixture.report,
				name: "ESLint",
				directory,
				reports: [{ kind: "lint", file: "lint.json", failed: true, issues: 2 }],
			},
			{
				...fixture.report,
				name: "Super-Linter",
				directory,
				outcome: "failure",
				reports: [{ kind: "lint", file: "lint.md", toolOwned: true }],
			},
		];

		// Act
		const { comment } = await render(fixture, { checks });

		// Assert
		assert.match(comment, /<summary>❌ ESLint · no-undef/);
		assert.match(comment, /src\/app.js#L42\)/);
		assert.match(comment, /x is undefined/);
		assert.match(comment, /unused import/);
		assert.doesNotMatch(comment, /\/\.\.\/outside.js/);
		assert.match(comment, /&lt;details&gt;failure&lt;\/details&gt;/);
		assert.doesNotMatch(comment, /- ❌ Failed · \*\*ESLint/);
	});

	it("shows project and merged coverage, links missed ranges and keeps runtime totals", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const coverage = {
			coveredlines: 3,
			coverablelines: 7,
			linecoverage: 42.8,
			totalbranches: 0,
			coveredmethods: 1,
			totalmethods: 2,
			methodcoverage: 50,
		};
		writeCoverage(fixture, coverage, {
			1: 1,
			2: 1,
			3: 1,
			4: 0,
			5: 0,
			6: 0,
			7: 1,
		});
		const checks = [
			...["24", "26"].map((runtime) => ({
				...fixture.report,
				variant: { runtime },
				reports: [
					{ kind: "test", summary: { tests: 3, passed: 2, skipped: 1 } },
				],
			})),
			{
				...fixture.report,
				reports: [{ kind: "coverage" }],
				coverage,
			},
		];

		// Act
		const { comment, failures } = await render(fixture, { checks });

		// Assert
		assert.match(
			comment,
			/\*\*4 passed\*\* · \*\*0 failed\*\* · \*\*2 skipped\*\*/,
		);
		assert.match(comment, /runtime: 24/);
		assert.match(comment, /runtime: 26/);
		assert.match(comment, /\| Methods \| \*\*50%\*\* \| 1 \/ 2 \| 1 \|/);
		assert.match(comment, /42.8% \| - \| 4 \|/);
		assert.match(comment, /source\.js#L1-L3\).+source\.js#L7\)/);
		assert.doesNotMatch(
			comment,
			/0% branches|Test diagnostics|Checks needing attention|NaN|covered\.js/,
		);
		assert.equal(failures.length, 0);
	});

	for (const provider of ["codecov", "coveralls"]) {
		it(`keeps test and validator failures expandable when ${provider} overrides coverage comments`, async (t) => {
			// Arrange
			const fixture = createReportFixture(t);
			const coverage = {
				linecoverage: 75,
				coveredlines: 3,
				coverablelines: 4,
				branchcoverage: 50,
				coveredbranches: 1,
				totalbranches: 2,
			};
			writeCoverage(fixture, coverage, { 1: 0, 2: 0, 3: 0, 4: 1 });
			const checks = [
				testCheck(fixture),
				lintCheck(fixture, "README.md\n 29:13 incorrect term\n</details>"),
				{
					...fixture.report,
					reports: [{ kind: "coverage" }],
					coverage,
				},
			];

			// Act
			const { summary, comment } = await render(fixture, {
				checks,
				reporters: { ...reporters, coverage: ["auto", provider, "comment"] },
			});

			// Assert
			assert.match(comment, /<summary>❌ Super-Linter · NATURAL/);
			assert.match(comment, /29:13 incorrect term\n&lt;\/details&gt;/);
			assert.match(comment, /README.md#L29/);
			assert.match(comment, /Detailed test trace/);
			assert.doesNotMatch(
				comment,
				/### Test coverage|75%|source\.js|ReportGenerator|[Uu]ncovered/,
			);
			assert.match(summary, /\*\*75% lines\*\*/);
			assert.match(summary, /75% \| 50% \| 1 \|/);
			assert.match(summary, /Uncovered source lines/);
		});
	}

	it("bounds multibyte previews before dropping failures and preserves balanced sections", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const checks = Array.from({ length: 12 }, () =>
			lintCheck(fixture, `lint error ${"✨".repeat(20000)}`),
		);

		// Act
		const { comment, summary } = await render(fixture, { checks });

		// Assert
		for (const [result, budget] of [
			[comment, 60000],
			[summary, 480000],
		]) {
			assert.ok(Buffer.byteLength(result) <= budget);
			assert.match(result, /lint error/);
			assert.match(result, /12 failed/);
			assert.equal(
				result.match(/<details>/g).length,
				result.match(/<\/details>/g).length,
			);
			assert.ok(result.isWellFormed());
		}
	});

	it("keeps coverage totals and sample source links when line ranges exceed both budgets", async (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const coverage = {
			linecoverage: 50,
			coveredlines: 10000,
			coverablelines: 20000,
		};
		const lines = Object.fromEntries(
			Array.from({ length: 10000 }, (_, index) => [2 * index + 1, 1]),
		);
		writeCoverage(fixture, coverage, lines);
		const checks = [
			{
				...fixture.report,
				coverage,
				reports: [{ kind: "coverage" }],
			},
		];

		// Act
		const { comment, summary } = await render(fixture, { checks });

		// Assert
		for (const result of [comment, summary]) {
			assert.match(result, /50% lines/);
			assert.match(result, /10000 uncovered lines/);
			assert.match(result, /source\.js#L1\)/);
			assert.match(result, /shortened/);
			assert.doesNotMatch(result, /source\.js#L19999\)/);
		}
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
		assert.match(comment, /Needs attention \(30\).*1 passed/);
		assert.ok(
			comment.indexOf("**build**: failure") <
				comment.indexOf("### Checks needing attention"),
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
