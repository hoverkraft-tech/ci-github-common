import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { PrepareReports } from "./PrepareReports.js";

function createPreparationFixture(t, exec) {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), "prepare-reports-test-"));
	t.after(() => fs.rmSync(root, { recursive: true, force: true }));
	const directory = path.join(root, "reports");
	fs.mkdirSync(directory);
	fs.mkdirSync(path.join(root, "app"));
	fs.writeFileSync(
		path.join(root, "app", "source.js"),
		"export const answer = 42;\n",
	);
	const outputs = {};
	const action = new PrepareReports({
		exec,
		core: {
			setOutput: (key, value) => {
				outputs[key] = value;
			},
		},
		context: { runId: 1, job: "test", sha: "a".repeat(40), payload: {} },
	});
	return {
		root,
		directory,
		outputs,
		action,
		options: {
			directory,
			workspace: root,
			temporaryDirectory: root,
			outcome: "success",
		},
	};
}

describe("PrepareReports", () => {
	it("retains the declared check when optional lint output is absent", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		const definition = JSON.stringify({
			name: "Composer validation",
			reports: [{ kind: "lint", optional: true }],
		});

		// Act
		const { root } = await fixture.action.prepare({
			...fixture.options,
			definition,
			directory: "",
			outcome: "failure",
		});
		await fixture.action.finish(root, "skipped");

		// Assert
		const report = JSON.parse(fs.readFileSync(path.join(root, "report.json")));
		assert.deepEqual(report.kinds, ["lint"]);
		assert.deepEqual(report.reports, []);
		assert.deepEqual(report.errors, []);
		assert.equal(fixture.outputs.outcome, "failure");
	});

	it("ESLint diagnostics preserve severity and repository-relative locations", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t, {
			getExecOutput: async (_command, _args, { input }) => ({
				stdout: input.toString(),
			}),
		});
		const source = path.join(fixture.root, "app", "source.js");
		fs.writeFileSync(
			path.join(fixture.directory, "eslint.json"),
			JSON.stringify([
				{
					filePath: source,
					source: fs.readFileSync(source, "utf8"),
					messages: [
						{
							ruleId: "no-unused-vars",
							severity: 2,
							message: "Unused variable",
							line: 1,
							column: 14,
						},
						{
							ruleId: "semi",
							severity: 1,
							message: "Extra semicolon",
							line: 1,
							column: 25,
						},
					],
				},
			]),
		);

		// Act
		const { root, bundle } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({ name: "Lint", reports: [{ kind: "lint" }] }),
		});
		await fixture.action.finish(root, "skipped");

		// Assert
		assert.deepEqual(bundle.errors, []);
		assert.equal(bundle.reports[0].issues, 2);
		assert.equal(fixture.outputs.failed, true);
		const { diagnostics } = JSON.parse(
			fs.readFileSync(path.join(root, bundle.reports[0].file)),
		);
		assert.deepEqual(
			diagnostics.map(({ severity }) => severity),
			["ERROR", "WARNING"],
		);
		assert.equal(diagnostics[0].location.path, "app/source.js");
		assert.deepEqual(diagnostics[0].location.range.start, {
			line: 1,
			column: 14,
		});
		assert.equal(diagnostics[0].code.value, "no-unused-vars");
	});

	it("retains failed Super-Linter output and counts validators independently of exit codes", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		const output = path.join(fixture.directory, "super-linter");
		fs.mkdirSync(output);
		fs.writeFileSync(
			path.join(fixture.directory, "super-linter-summary.md"),
			"# Lint",
		);
		for (const [file, value] of Object.entries({
			"command-exit-code-YAML": "0\n",
			"stdout-YAML": "successful output",
			"command-exit-code-NATURAL_LANGUAGE": "3\n",
			"stdout-NATURAL_LANGUAGE":
				"\u001b[31m/github/workspace/README.md\u001b[0m\n 29:13 incorrect term",
			"stderr-NATURAL_LANGUAGE": "Try textlint --fix",
			"command-exit-code-GITLEAKS": "1",
			"stdout-GITLEAKS": "sensitive finding",
		}))
			fs.writeFileSync(
				path.join(output, `super-linter-parallel-${file}`),
				value,
			);

		// Act
		const { bundle } = await fixture.action.prepare({
			...fixture.options,
			outcome: "failure",
			definition: JSON.stringify({
				name: "Super-Linter",
				reports: [{ kind: "lint", pattern: "super-linter-summary.md" }],
			}),
		});

		// Assert
		assert.deepEqual(bundle.errors, []);
		assert.deepEqual(bundle.reports[0].validators, [
			{ name: "GITLEAKS", failed: true },
			{
				name: "NATURAL_LANGUAGE",
				failed: true,
				output: "README.md\n 29:13 incorrect term\nTry textlint --fix",
			},
			{ name: "YAML", failed: false },
		]);
	});

	for (const rootTag of ["testsuite", "testsuites"])
		it(`native ${rootTag} failures remain valid evidence and fail the producer`, async (t) => {
			// Arrange
			const fixture = createPreparationFixture(t);
			fs.writeFileSync(
				path.join(fixture.directory, "junit.xml"),
				`<${rootTag}><testcase name="passes"/><testcase name="fails"><failure message="expected"/></testcase></${rootTag}>`,
			);
			// Act
			const { root, bundle } = await fixture.action.prepare({
				...fixture.options,
				definition: JSON.stringify({
					name: "Tests",
					reports: [{ kind: "test" }],
				}),
			});
			await fixture.action.finish(root, "skipped");
			// Assert
			assert.deepEqual(bundle.errors, []);
			assert.equal(bundle.reports[0].summary.failed, 1);
			assert.equal(fixture.outputs.failed, true);
			assert.ok(fs.existsSync(path.join(root, "native", "1-junit.xml")));
		});

	it("one Vitest/Jest JSON file supplies test results and Istanbul coverage", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		const input = JSON.parse(
			fs.readFileSync(
				new URL("../tests/fixtures/jest-report.json", import.meta.url),
				"utf8",
			),
		);
		fs.writeFileSync(
			path.join(fixture.directory, "results.json"),
			JSON.stringify(input),
		);
		// Act
		const { root, bundle } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({
				name: "Tests",
				project: "app",
				reports: [
					{ kind: "test" },
					{ kind: "coverage", language: "JavaScript" },
				],
			}),
		});
		// Assert
		assert.deepEqual(bundle.errors, []);
		assert.equal(bundle.reports.length, 2);
		assert.equal(fs.readdirSync(path.join(root, "native")).length, 1);
		assert.equal(bundle.reports[0].summary.passed, 1);
		assert.equal(bundle.reports[0].summary.failed, 1);
		assert.equal(bundle.reports[0].summary.skipped, 1);
		assert.match(
			fs.readFileSync(path.join(root, bundle.reports[1].file), "utf8"),
			/filename="app\/source.js"/,
		);
	});

	it("discovery separates native result kinds and keeps valid evidence beside malformed reports", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		fs.mkdirSync(path.join(fixture.directory, "nested"));
		fs.writeFileSync(
			path.join(fixture.directory, "nested", "suite.xml"),
			'<testsuite><testcase name="passes"/></testsuite>',
		);
		fs.writeFileSync(
			path.join(fixture.directory, "measurement.xml"),
			"<coverage><project/></coverage>",
		);
		fs.writeFileSync(
			path.join(fixture.directory, "measurement.info"),
			"SF:source.js\nDA:1,1\nend_of_record\n",
		);
		fs.writeFileSync(path.join(fixture.directory, "invalid.json"), "{");
		fs.writeFileSync(path.join(fixture.directory, "unused.info"), "");
		fs.writeFileSync(
			path.join(fixture.directory, "index.html"),
			"<!DOCTYPE html><html/>",
		);
		fs.symlinkSync(
			path.join(fixture.root, "app", "source.js"),
			path.join(fixture.directory, "outside.xml"),
		);
		// Act
		const { root, bundle } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({
				name: "Tests",
				reports: [{ kind: "test" }, { kind: "coverage" }],
			}),
		});
		// Assert
		assert.deepEqual(
			bundle.reports.map((report) => report.kind),
			["test", "coverage", "coverage"],
		);
		assert.equal(bundle.reports[0].summary.passed, 1);
		assert.equal(bundle.errors.length, 2);
		assert.match(bundle.errors.join("\n"), /invalid.json/);
		assert.match(bundle.errors.join("\n"), /leaves its directory/);
		assert.ok(
			fs
				.readdirSync(path.join(root, "native"))
				.some((file) => file.endsWith("invalid.json")),
		);
	});

	it("discovery requires a supported output for each requested kind", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		fs.writeFileSync(
			path.join(fixture.directory, "unknown.json"),
			JSON.stringify({ message: "No structured test results" }),
		);
		// Act
		const { bundle } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({
				name: "Tests",
				reports: [{ kind: "test" }, { kind: "coverage" }],
			}),
		});
		// Assert
		assert.equal(bundle.reports.length, 0);
		assert.equal(bundle.errors.length, 2);
		assert.match(bundle.errors[0], /Missing required test report/);
		assert.match(bundle.errors[1], /Missing required coverage report/);
	});

	it("discovers Cobertura declarations while rejecting entity definitions", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		const declaration =
			'<!DOCTYPE coverage SYSTEM "http://cobertura.sourceforge.net/xml/coverage-04.dtd">';
		fs.writeFileSync(
			path.join(fixture.directory, "coverage.xml"),
			`${declaration}<coverage><packages/></coverage>`,
		);
		fs.writeFileSync(
			path.join(fixture.directory, "unsafe.xml"),
			'<!DOCTYPE coverage [<!ENTITY secret SYSTEM "file:///etc/passwd">]><coverage>&secret;</coverage>',
		);

		// Act
		const { root, bundle } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({
				name: "Coverage",
				reports: [{ kind: "coverage" }],
			}),
		});

		// Assert
		assert.equal(bundle.reports.length, 1);
		assert.equal(bundle.reports[0].kind, "coverage");
		assert.deepEqual(bundle.errors, ["unsafe.xml: Unsafe report XML."]);
		assert.match(
			fs.readFileSync(path.join(root, bundle.reports[0].file), "utf8"),
			/<!DOCTYPE coverage SYSTEM/,
		);
	});

	it("missing, malformed and escaping reports cannot satisfy the producer contract", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		fs.writeFileSync(
			path.join(fixture.directory, "bad.xml"),
			"<testsuite><testcase></testsuite>",
		);
		fs.symlinkSync(
			path.join(fixture.root, "app", "source.js"),
			path.join(fixture.directory, "outside.xml"),
		);
		// Act
		const { bundle } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({
				name: "Tests",
				reports: [
					{ kind: "test", pattern: "missing.xml" },
					{ kind: "test", pattern: "bad.xml" },
					{ kind: "test", pattern: "outside.xml" },
				],
			}),
		});
		// Assert
		assert.equal(bundle.reports.length, 0);
		assert.equal(bundle.errors.length, 3);
		assert.match(bundle.errors.join("\n"), /Missing required/);
		assert.match(bundle.errors.join("\n"), /unsafe|Invalid/);
		assert.match(bundle.errors.join("\n"), /leaves its directory/);
	});

	it("keeps LCOV branch identities and reports a rejected file even on a zero exit", async (t) => {
		// Arrange
		const fixture = createPreparationFixture(t);
		const branches = "BRDA:2,3,7,1\nBRDA:2,3,8,-\nDA:1,1\nend_of_record\n";
		fs.writeFileSync(
			path.join(fixture.directory, "good.info"),
			`SF:source.js\n${branches}`,
		);
		fs.writeFileSync(path.join(fixture.directory, "bad.xml"), "<coverage/>");
		const { root } = await fixture.action.prepare({
			...fixture.options,
			definition: JSON.stringify({
				name: "Tests",
				project: "app",
				reports: [{ kind: "coverage", pattern: "*" }],
			}),
		});
		fs.mkdirSync(path.join(root, "coverage"));
		fs.writeFileSync(
			path.join(root, "coverage", "Summary.json"),
			JSON.stringify({ summary: { coverablelines: 1 } }),
		);
		fs.writeFileSync(
			path.join(root, "coverage", "Cobertura.xml"),
			'<coverage><sources/><packages><package><classes><class filename="source.js"><lines><line number="1" hits="1" branch="true" condition-coverage="50% (1/2)"/></lines></class></classes></package></packages></coverage>',
		);
		fixture.action.exec = {
			async getExecOutput(_command, args) {
				const valid = args[0].endsWith(".info");
				const target = args
					.find((arg) => arg.startsWith("-targetdir:"))
					.slice(11);
				fs.mkdirSync(target);
				fs.writeFileSync(
					path.join(target, "Summary.json"),
					JSON.stringify({ summary: { coverablelines: 1, parser: "LCov" } }),
				);
				return {
					exitCode: 0,
					stdout: valid ? "" : "Error during reading report",
					stderr: "",
				};
			},
		};
		// Act
		await fixture.action.finish(
			root,
			"success",
			"reportgenerator",
			path.join(fixture.root, "app"),
			fixture.root,
		);
		// Assert
		const retained = JSON.parse(
			fs.readFileSync(path.join(root, "report.json")),
		);
		assert.equal(retained.errors.length, 1);
		assert.match(retained.errors[0], /Error during reading report/);
		const lcov = retained.reports.find((report) => report.format === "lcov");
		assert.equal(
			fs.readFileSync(path.join(root, lcov.file), "utf8"),
			`SF:./app/source.js\n${branches}`,
		);
		assert.match(
			fs.readFileSync(path.join(root, "coverage", "Cobertura.xml"), "utf8"),
			/filename="app\/source.js"/,
		);
		assert.equal(fs.readdirSync(path.join(root, "native")).length, 2);
		assert.match(
			fs.readFileSync(path.join(root, "coverage", "Cobertura.xml"), "utf8"),
			/branch="true" condition-coverage="50% \(1\/2\)"/,
		);
	});
});
