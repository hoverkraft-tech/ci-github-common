import fs from "node:fs";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";
import eslintFormatter from "eslint-formatter-rdjson";
import { ReportFiles } from "./ReportFiles.js";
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
			return {
				file: output,
				toolOwned: true,
				validators: this.#validators(path.dirname(file)),
			};
		}
		let input = fs.readFileSync(file, "utf8");
		let format =
			selector.format ||
			(input.trimStart().startsWith("<") ? "checkstyle" : "sarif");
		if (input.trimStart().startsWith("[")) {
			input = eslintFormatter(JSON.parse(input), { rulesMeta: {} });
			format = "rdjson";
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

	// Use Super-Linter's per-validator files. Exit codes are statuses, not finding counts.
	#validators(directory) {
		const files = new ReportFiles(directory);
		const prefix = "super-linter/super-linter-parallel-";
		const status = `${prefix}command-exit-code-`;
		const validators = [];
		for (const file of files.select(`${status}*`).sort()) {
			const name = path.relative(directory, file).slice(status.length);
			if (!/^[A-Z0-9_]+$/.test(name)) continue;
			const code = fs.readFileSync(file, "utf8").trim();
			if (!/^\d+$/.test(code)) throw new Error(`Invalid exit code for ${name}`);
			const validator = { name, failed: Number(code) !== 0 };
			validators.push(validator);
			if (!validator.failed || name === "GITLEAKS") continue;
			// Trivy's stderr only contains debugging information.
			const streams = name === "TRIVY" ? ["stdout"] : ["stdout", "stderr"];
			const output = streams
				.flatMap((stream) =>
					files
						.select(`${prefix}${stream}-${name}`)
						.map((source) =>
							stripVTControlCharacters(fs.readFileSync(source, "utf8"))
								.replaceAll("/github/workspace/", "")
								.trim(),
						),
				)
				.join("\n");
			// The native summary is retained separately. Keep only a preview in report.json.
			if (output) validator.output = output.slice(0, 16_384).toWellFormed();
		}
		return validators;
	}
}
