import fs from "node:fs";
import path from "node:path";
import { XMLBuilder, XMLParser, XMLValidator } from "fast-xml-parser";
import coverageLibrary from "istanbul-lib-coverage";
import reportLibrary from "istanbul-lib-report";
import CoberturaReport from "istanbul-reports/lib/cobertura/index.js";
import { SourcePaths } from "./SourcePaths.js";

const { createCoverageMap } = coverageLibrary;
const { createContext } = reportLibrary;

export class CoverageReports {
	constructor(options, exec) {
		this.options = options;
		this.exec = exec;
		this.paths = new SourcePaths(options);
	}

	async convert(file, target) {
		const content = fs.readFileSync(file, "utf8");
		if (content.trimStart().startsWith("{")) {
			const value = JSON.parse(content);
			const coverageMap = createCoverageMap(value.coverageMap || value);
			if (!coverageMap.files().length)
				throw new Error("Coverage contains no files.");
			const mapped = createCoverageMap({});
			for (const filename of coverageMap.files()) {
				const coverage = coverageMap.fileCoverageFor(filename);
				coverage.data.path = path.join(
					this.options.workspace,
					this.paths.resolve(filename, true),
				);
				mapped.addFileCoverage(coverage);
			}
			const output = `${target}.xml`;
			new CoberturaReport({
				file: path.basename(output),
				projectRoot: this.options.workspace,
			}).execute(
				createContext({ dir: path.dirname(output), coverageMap: mapped }),
			);
			return { file: output };
		}
		const output = `${target}${path.extname(file) || ".info"}`;
		fs.copyFileSync(file, output);
		return { file: output };
	}

	async finalize(directory, bundle, coverageOutcome, tool, sourceDirectory) {
		const reports = bundle.reports.filter(
			(report) => report.kind === "coverage",
		);
		if (!reports.length) return;
		if (coverageOutcome !== "success") {
			bundle.errors.push(
				"Coverage conversion failed. See ReportGenerator logs.",
			);
			return;
		}
		// ReportGenerator can log parse errors and exit zero. Require a measurement
		// from each promised file so a valid file cannot hide a rejected one.
		const validation = path.join(directory, ".coverage-validation");
		for (const report of reports) {
			try {
				await this.#validate(
					directory,
					report,
					validation,
					tool,
					sourceDirectory,
				);
			} catch (error) {
				bundle.errors.push(`${report.file}: ${error.message}`);
			} finally {
				fs.rmSync(validation, { recursive: true, force: true });
			}
		}
		try {
			const summary = JSON.parse(
				fs.readFileSync(path.join(directory, "coverage", "Summary.json")),
			).summary;
			if (!(summary.coverablelines > 0))
				throw new Error("Coverage contains no instrumented lines.");
			bundle.coverage = summary;
			bundle.uncovered = this.#mapSources(
				path.join(directory, "coverage", "Cobertura.xml"),
			);
		} catch (error) {
			bundle.errors.push(`Coverage source mapping: ${error.message}`);
		}
	}

	async #validate(directory, report, validation, tool, sourceDirectory) {
		const result = await this.exec.getExecOutput(
			tool,
			[
				`-reports:${path.join(directory, report.file)}`,
				`-targetdir:${validation}`,
				"-reporttypes:JsonSummary",
				"-verbosity:Error",
				`-sourcedirs:${sourceDirectory};${this.options.workspace}`,
			],
			{ silent: true },
		);
		if (result.stdout.trim() || result.stderr?.trim())
			throw new Error(result.stdout || result.stderr);
		const measurement = JSON.parse(
			fs.readFileSync(path.join(validation, "Summary.json")),
		).summary;
		if (!(measurement.coverablelines > 0))
			throw new Error("No instrumented source lines.");
	}

	#mapSources(coverageFile) {
		const uncovered = new Map();
		let source;
		const options = { ignoreAttributes: false, processEntities: false };
		const parser = new XMLParser({
			...options,
			updateTag: (tag, location, attributes) => {
				if (tag === "class") {
					source = this.paths.resolve(attributes["@_filename"], true);
					attributes["@_filename"] = source;
					// ReportGenerator merges equal class/file basenames. Use the
					// repository path as identity without its nested-class separator.
					attributes["@_name"] = encodeURIComponent(source);
				}
				// Class lines already include method lines. Keep each location once.
				if (
					tag === "line" &&
					location.endsWith(".class.lines.line") &&
					attributes["@_hits"] === "0"
				) {
					const number = Number(attributes["@_number"]);
					if (Number.isSafeInteger(number) && number > 0) {
						if (!uncovered.has(source)) uncovered.set(source, new Set());
						uncovered.get(source).add(number);
					}
				}
				return tag;
			},
		});
		const report = parser.parse(fs.readFileSync(coverageFile, "utf8"));
		report.coverage.sources = { source: "." };
		const mapped = new XMLBuilder({
			...options,
			suppressBooleanAttributes: false,
		}).build(report);
		if (XMLValidator.validate(mapped) !== true)
			throw new Error("Mapped coverage must remain valid XML.");
		fs.writeFileSync(coverageFile, mapped);
		return Array.from(uncovered, ([file, lines]) => ({
			file,
			lines: [...lines].sort((a, b) => a - b),
		}));
	}
}
