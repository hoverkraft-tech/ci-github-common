import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { ReportDiscovery } from "./ReportDiscovery.js";
import { ReportFiles } from "./ReportFiles.js";

describe("ReportDiscovery", () => {
	it("recognizes Astro text reports with repeated filename markers", (t) => {
		// Arrange
		const directory = fs.mkdtempSync(
			path.join(os.tmpdir(), "report-discovery-"),
		);
		t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
		const astro = [`${"astro".repeat(40)}.txt`, "project-astro.log"];
		for (const name of [...astro, "notes.txt", `${"astro".repeat(40)}.xml`])
			fs.writeFileSync(path.join(directory, name), "No errors found.");
		const errors = [];
		const discovery = new ReportDiscovery(new ReportFiles(directory));

		// Act
		const reports = discovery.scan(directory, errors);

		// Assert
		assert.deepEqual(errors, []);
		assert.deepEqual(
			reports.map(({ file, kind }) => [path.basename(file), kind]).sort(),
			astro.map((file) => [file, "lint"]).sort(),
		);
	});
});
