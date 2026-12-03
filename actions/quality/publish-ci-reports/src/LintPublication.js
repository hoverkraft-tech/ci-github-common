import fs from "node:fs";
import path from "node:path";

export class LintPublication {
	constructor({ core, exec }) {
		this.core = core;
		this.exec = exec;
	}
	async lint(directory) {
		const data = JSON.parse(
			fs.readFileSync(path.join(directory, "collection.json")),
		);
		const diagnostics = [];
		for (const file of fs.globSync("lint/*.json", { cwd: directory }))
			diagnostics.push(
				...(JSON.parse(fs.readFileSync(path.join(directory, file)))
					.diagnostics || []),
			);
		const input = Buffer.from(
			JSON.stringify({ source: { name: "CI lint" }, diagnostics }),
		);
		if (data.reporters.lint.includes("annotations")) {
			await this.exec.exec(
				"reviewdog",
				["-f=rdjson", "-reporter=github-annotations", "-filter-mode=nofilter"],
				{ input },
			);
		}
		if (data.reporters.lint.includes("code-scanning")) {
			const result = await this.exec.getExecOutput(
				"reviewdog",
				["-f=rdjson", "-reporter=sarif", "-filter-mode=nofilter"],
				{ input, silent: true },
			);
			fs.writeFileSync(path.join(directory, "lint.sarif"), result.stdout);
			this.core.setOutput("sarif", path.join(directory, "lint.sarif"));
		}
	}
}
