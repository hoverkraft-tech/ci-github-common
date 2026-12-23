import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { createReportFixture } from "../tests/fixtures/report-fixture.js";
import { Collection } from "./Collection.js";

describe("Collection", () => {
	it("keeps a single validated measurement even when it covers multiple files", (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const summary = { coverablelines: 2, coveredbranches: 1, totalbranches: 4 };
		const directory = fixture.write("app", {
			...fixture.report,
			coverage: summary,
		});
		const reports = ["a", "b"].map((file) => ({ kind: "coverage", file }));
		const check = { ...fixture.report, directory, coverage: summary, reports };

		// Act
		const staged = new Collection(fixture.directory).stage([
			check,
			{ ...check, errors: ["Invalid coverage"] },
		]);

		// Assert
		const target = path.join(fixture.publicationDirectory, "coverage");
		assert.equal(staged.coverageTypes, "cjson");
		assert.deepEqual(
			JSON.parse(fs.readFileSync(path.join(target, "Summary.json"))).summary,
			summary,
		);
		assert.deepEqual(
			fs.readFileSync(path.join(target, "Cobertura.xml")),
			fs.readFileSync(path.join(directory, "coverage/Cobertura.xml")),
		);
	});

	it("deduplicates mapped LCOV and keeps one merge format per language", (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const write = (name, language, files) => {
			const check = {
				...fixture.report,
				name,
				coverage: { coverablelines: 1 },
			};
			const directory = fixture.write(name, check);
			const report = { kind: "coverage", language };
			const reports = files?.map((file) => {
				fs.writeFileSync(
					path.join(directory, file),
					`SF:./${file}.js\nDA:1,1\nend_of_record\n`,
				);
				return { ...report, format: "lcov", file };
			}) ?? [report];
			return { ...check, directory, reports };
		};
		const checks = [
			write("app", "TypeScript", ["a", "b"]),
			write("lib", "TypeScript", ["a"]),
			write("api", "JavaScript", ["c"]),
			write("worker", "JavaScript"),
		];

		// Act
		const staged = new Collection(fixture.directory).stage(checks);

		// Assert
		assert.deepEqual(
			staged.coverage.TypeScript.map((file) => path.basename(file)),
			["a", "b"],
		);
		assert.deepEqual(
			staged.coverage.JavaScript,
			checks
				.slice(2)
				.map((check) => path.join(check.directory, "coverage/Cobertura.xml")),
		);
		assert.match(staged.coverageTypes, /JsonSummary/);
	});

	it("replaces older attempts while retaining other runtimes and distinct executions", (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		fixture.write("first", fixture.report);
		fixture.write("rerun", {
			...fixture.report,
			attempt: "2",
			outcome: "failure",
		});
		fixture.write("other-runtime", {
			...fixture.report,
			variant: { runtime: "26" },
		});
		fixture.write("another-execution", { ...fixture.report, attempt: "2" });
		const collection = new Collection(fixture.directory, {
			run: 1,
			sha: fixture.report.sha,
		});

		// Act
		const reports = collection.read();

		// Assert
		assert.deepEqual(
			reports
				.map(({ artifactName, outcome }) => [artifactName, outcome])
				.sort(),
			[
				["another-execution", "success"],
				["other-runtime", "success"],
				["rerun", "failure"],
			],
		);
	});

	it("rejects two copies of the same artifact", (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		fixture.write("first", {
			...fixture.report,
			artifactName: "same-artifact",
		});
		fixture.write("duplicate", {
			...fixture.report,
			artifactName: "same-artifact",
		});
		const collection = new Collection(fixture.directory, {
			run: 1,
			sha: fixture.report.sha,
		});

		// Act
		const read = () => collection.read();

		// Assert
		assert.throws(read, /Duplicate report/);
	});

	it("rejects another commit and files outside the artifact", (t) => {
		// Arrange
		const fixture = createReportFixture(t);
		const directory = fixture.write("source", fixture.report);
		const collection = new Collection(fixture.directory, {
			run: 1,
			sha: "b".repeat(40),
		});

		// Act
		const read = () => collection.read();
		const outsideFile = () => Collection.file({ directory }, "../../outside");

		// Assert
		assert.throws(read, /provenance/);
		assert.throws(outsideFile, /Invalid report/);
	});
});
