import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { createReportFixture } from "../tests/fixtures/report-fixture.js";
import { CoveragePublication } from "./CoveragePublication.js";

describe("CoveragePublication", () => {
	for (const coverablelines of [0, 1]) {
		it(`${coverablelines ? "prepares" : "rejects"} coverage with ${coverablelines} source lines`, async (t) => {
			// Arrange
			const fixture = createReportFixture(t);
			fs.mkdirSync(path.join(fixture.publicationDirectory, "coverage"));
			fs.writeFileSync(
				path.join(fixture.directory, "collection.json"),
				'{"native":false,"reporters":{"coverage":["auto"]}}',
			);
			fs.writeFileSync(
				path.join(fixture.publicationDirectory, "coverage", "Summary.json"),
				JSON.stringify({ summary: { coverablelines } }),
			);
			const outputs = {};
			const action = new CoveragePublication({
				core: {
					setOutput: (name, value) => {
						outputs[name] = value;
					},
				},
			});

			// Act
			const result = action.prepare({
				directory: fixture.directory,
				publicationDirectory: fixture.publicationDirectory,
			});

			// Assert
			if (coverablelines === 0) {
				await assert.rejects(result, /Merged coverage is empty/);
			} else {
				await result;
				assert.equal(outputs.upload, false);
				assert.deepEqual(JSON.parse(outputs.matrix), { include: [] });
			}
		});
	}

	function setupUploads(t, coverage) {
		const fixture = createReportFixture(t);
		fs.mkdirSync(path.join(fixture.publicationDirectory, "coverage"));
		fs.writeFileSync(
			path.join(fixture.publicationDirectory, "coverage", "Summary.json"),
			JSON.stringify({ summary: { coverablelines: 3 } }),
		);
		fs.writeFileSync(
			path.join(fixture.publicationDirectory, "coverage", "Cobertura.xml"),
			"<coverage/>",
		);
		fs.writeFileSync(
			path.join(fixture.directory, "collection.json"),
			JSON.stringify({
				native: true,
				reporters: { coverage: ["auto", "codecov", "coveralls"] },
				coverage,
			}),
		);
		const outputs = {},
			merged = [];
		const action = new CoveragePublication({
			core: {
				setOutput: (name, value) => {
					outputs[name] = value;
				},
			},
			exec: {
				async exec(_tool, args) {
					merged.push(args[0]);
					const target = args
						.find((arg) => arg.startsWith("-targetdir:"))
						.slice("-targetdir:".length);
					fs.mkdirSync(target, { recursive: true });
					fs.writeFileSync(path.join(target, "Cobertura.xml"), "<coverage/>");
				},
			},
		});
		return { fixture, outputs, merged, action };
	}

	it("reuses the published measurement for a single GitHub language", async (t) => {
		// Arrange
		const { fixture, action, outputs } = setupUploads(t, {
			JavaScript: ["app.info", "lib.info"],
		});

		// Act
		await action.prepare(fixture);

		// Assert
		const { include } = JSON.parse(outputs.matrix);
		assert.deepEqual(
			include.map(({ provider }) => provider),
			["github", "codecov", "coveralls"],
		);
		assert.ok(include.every(({ file }) => file === "coverage/Cobertura.xml"));
	});

	it("coverage uploads group each language once and keep portable paths for every selected provider", async (t) => {
		// Arrange
		const { fixture, action, outputs, merged } = setupUploads(t, {
			JavaScript: ["app.xml", "lib.xml"],
			Python: ["service.xml"],
		});

		// Act
		await action.prepare({ ...fixture, tool: "reportgenerator" });

		// Assert
		assert.equal(outputs.upload, true);
		assert.deepEqual(merged, [
			"-reports:app.xml;lib.xml",
			"-reports:service.xml",
		]);
		const { include } = JSON.parse(outputs.matrix);
		assert.deepEqual(
			include.map(({ provider, language }) => [provider, language]),
			[
				["github", "JavaScript"],
				["github", "Python"],
				["codecov", undefined],
				["coveralls", undefined],
			],
		);
		assert.equal(new Set(include.map((row) => row.label)).size, include.length);
		for (const { file } of include) {
			assert.equal(path.isAbsolute(file), false);
			assert.ok(
				fs.statSync(path.join(fixture.publicationDirectory, file)).size > 0,
			);
		}
		assert.equal(include[2].file, include[3].file);
	});
});
