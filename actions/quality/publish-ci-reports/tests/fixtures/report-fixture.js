import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function createReportFixture(t) {
	const directory = fs.mkdtempSync(
		path.join(os.tmpdir(), "publish-reports-test-"),
	);
	t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
	fs.mkdirSync(path.join(directory, "incoming"));
	const publicationDirectory = path.join(directory, "publication");
	fs.mkdirSync(publicationDirectory);
	const report = {
		version: 1,
		name: "Tests",
		project: ".",
		variant: { runtime: "24" },
		outcome: "success",
		run: "1",
		attempt: "1",
		sha: "a".repeat(40),
		reports: [],
		errors: [],
	};
	const write = (name, value) => {
		const dir = path.join(directory, "incoming", name);
		fs.mkdirSync(dir, { recursive: true });
		fs.writeFileSync(
			path.join(dir, "report.json"),
			JSON.stringify({ artifactName: name || "artifact", ...value }),
		);
		if (value.coverage) {
			const target = path.join(dir, "coverage");
			fs.mkdirSync(target);
			fs.writeFileSync(
				path.join(target, "Summary.json"),
				JSON.stringify({ summary: value.coverage }),
			);
			fs.writeFileSync(
				path.join(target, "Cobertura.xml"),
				'<coverage line-rate="1"/>',
			);
		}
		return dir;
	};
	return { directory, publicationDirectory, report, write };
}
