import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createReportFixture } from "../tests/fixtures/report-fixture.js";

const { Collection } = await import(
	process.env.ACTION_ENTRYPOINT || "./index.js"
);

describe("Collection", () => {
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
