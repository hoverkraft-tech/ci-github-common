import fs from "node:fs";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";
import sarifFormatter from "@microsoft/eslint-formatter-sarif";
import { SourcePaths } from "./SourcePaths.js";

export class LintReports {
	constructor(options, exec) {
		this.options = options;
		this.exec = exec;
		this.paths = new SourcePaths(options);
	}

	async convert(file, target, selector) {
		if (path.basename(file) === "super-linter-summary.md") {
			const output = `${target}.md`;
			fs.copyFileSync(file, output);
			return { file: output, toolOwned: true };
		}
		let input = fs.readFileSync(file, "utf8");
		let format =
			selector.format ||
			(input.trimStart().startsWith("<") ? "checkstyle" : "sarif");
		if (input.trimStart().startsWith("[")) {
			input = sarifFormatter(JSON.parse(input), { rulesMeta: {} });
			format = "sarif";
		}
		const isAstro =
			path.basename(file).includes("astro") &&
			[".txt", ".log"].includes(path.extname(file));
		const formatArguments = isAstro
			? [
					"-efm=%f:%l:%c - %trror %m",
					"-efm=%f:%l:%c - %tarning %m",
					"-efm=%f:%l:%c - hint %m",
					"-efm=%-G%.%#",
				]
			: [`-f=${format}`];
		const parsed = await this.exec.getExecOutput(
			"reviewdog",
			[...formatArguments, "-reporter=rdjson", "-filter-mode=nofilter"],
			{
				input: Buffer.from(stripVTControlCharacters(input)),
				silent: true,
				cwd: path.join(this.options.workspace, this.options.project),
			},
		);
		const diagnostics = JSON.parse(parsed.stdout);
		for (const diagnostic of diagnostics.diagnostics || []) {
			const source = this.paths.resolve(diagnostic.location?.path);
			if (diagnostic.location) diagnostic.location.path = source;
		}
		const output = `${target}.json`;
		fs.writeFileSync(output, JSON.stringify(diagnostics));
		return {
			file: output,
			issues: diagnostics.diagnostics?.length || 0,
			failed:
				diagnostics.diagnostics?.some((item) => item.severity === "ERROR") ||
				false,
		};
	}
}
