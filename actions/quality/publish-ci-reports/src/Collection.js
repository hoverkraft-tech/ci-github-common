import fs from "node:fs";
import path from "node:path";

/** Assemble this run's normalized artifacts without reparsing native formats. */
export class Collection {
	constructor(directory, source) {
		this.directory = directory;
		this.source = source;
	}
	read() {
		const directory = path.join(this.directory, "incoming");
		const { run, sha } = this.source;
		const checks = new Map();
		const artifacts = new Set();
		for (const file of fs.globSync(["report.json", "*/report.json"], {
			cwd: directory,
		})) {
			const report = JSON.parse(fs.readFileSync(path.join(directory, file)));
			if (typeof report.artifactName !== "string" || !report.artifactName)
				throw new Error(`Missing report artifact identity: ${file}`);
			if (artifacts.has(report.artifactName))
				throw new Error(`Duplicate report artifact: ${report.artifactName}`);
			artifacts.add(report.artifactName);
			if (
				report.version !== 1 ||
				report.run !== String(run) ||
				report.sha !== sha
			)
				throw new Error(`Report provenance mismatch: ${file}`);
			if (
				!Number.isSafeInteger(Number(report.attempt)) ||
				Number(report.attempt) < 1
			)
				throw new Error(`Invalid report attempt: ${file}`);
			report.directory = path.dirname(path.join(directory, file));
			const key = JSON.stringify([
				report.name,
				report.project,
				Object.entries(report.variant).sort(),
			]);
			const previous = checks.get(key);
			if (!previous || Number(previous[0].attempt) < Number(report.attempt))
				checks.set(key, [report]);
			else if (Number(previous[0].attempt) === Number(report.attempt))
				previous.push(report);
		}
		return [...checks.values()]
			.flat()
			.sort((a, b) =>
				`${a.project}/${a.name}`.localeCompare(`${b.project}/${b.name}`),
			);
	}

	static file(check, relative) {
		const file = path.resolve(check.directory, relative);
		if (
			!file.startsWith(`${check.directory}${path.sep}`) ||
			!fs
				.realpathSync(file)
				.startsWith(`${fs.realpathSync(check.directory)}${path.sep}`) ||
			fs.lstatSync(file).isSymbolicLink() ||
			!fs.statSync(file).isFile()
		)
			throw new Error(`Invalid report file: ${relative}`);
		return file;
	}

	stage(checks) {
		const directory = this.directory;
		for (const folder of ["tests", "lint"])
			fs.mkdirSync(path.join(directory, folder), { recursive: true });
		const coverage = {};
		let testCount = 0,
			lintCount = 0;
		for (const check of checks) {
			for (const report of check.reports) {
				if (report.kind === "test")
					fs.copyFileSync(
						Collection.file(check, report.file),
						path.join(directory, "tests", `${testCount++}.json`),
					);
				if (report.kind === "lint" && !report.toolOwned)
					fs.copyFileSync(
						Collection.file(check, report.file),
						path.join(directory, "lint", `${lintCount++}.json`),
					);
			}
			if (!check.coverage || check.errors.length) continue;
			const measurements = check.reports.filter(
				(report) => report.kind === "coverage",
			);
			const names = [
				...new Set(
					measurements.map((report) => report.language).filter(Boolean),
				),
			];
			if (names.length > 1)
				throw new Error(`One check must measure one language: ${check.name}`);
			const language = names[0] || "Other";
			coverage[language] ||= [];
			coverage[language].push(Collection.file(check, "coverage/Cobertura.xml"));
		}
		return { coverage, testCount, lintCount };
	}
}
