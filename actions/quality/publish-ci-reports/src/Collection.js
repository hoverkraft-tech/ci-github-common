import { hash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** Select this run's normalized artifacts and stage their publication inputs. */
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
		}
		const measured = checks.filter(
			(check) => check.coverage && !check.errors.length,
		);
		if (measured.length === 1) this.#retainCoverage(measured[0]);
		return {
			testCount,
			lintCount,
			coverage: this.#coverageInputs(measured),
			coverageTypes:
				measured.length === 1 ? "cjson" : "Cobertura;JsonSummary;cjson",
		};
	}

	// A second pass through Cobertura loses branches without line hits.
	// Only the uncovered line map (cjson) still needs to be generated.
	#retainCoverage(check) {
		const target = path.join(this.directory, "publication", "coverage");
		fs.mkdirSync(target, { recursive: true });
		for (const file of ["Cobertura.xml", "Summary.json"])
			fs.copyFileSync(
				Collection.file(check, `coverage/${file}`),
				path.join(target, file),
			);
	}

	#coverageInputs(checks) {
		const producers = checks.map((check) => {
			const reports = check.reports.filter(
				(report) => report.kind === "coverage",
			);
			const names = [
				...new Set(reports.map((report) => report.language).filter(Boolean)),
			];
			if (names.length > 1)
				throw new Error(`One check must measure one language: ${check.name}`);
			const lcov =
				reports.length > 0 &&
				reports.every((report) => report.format === "lcov");
			return { check, language: names[0] || "Other", reports, lcov };
		});
		// Different formats can describe the same file with different class names.
		const coverage = Object.create(null);
		for (const [language, group] of Map.groupBy(
			producers,
			(item) => item.language,
		)) {
			coverage[language] =
				checks.length > 1 && group.every((item) => item.lcov)
					? this.#distinctLcov(group)
					: group.map(({ check }) =>
							Collection.file(check, "coverage/Cobertura.xml"),
						);
		}
		return coverage;
	}

	// ReportGenerator recalculates method hits when given identical LCOV twice.
	#distinctLcov(group) {
		const files = new Map();
		for (const { check, reports } of group) {
			for (const report of reports) {
				const file = Collection.file(check, report.file);
				if (/[;*?\r\n]/.test(file))
					throw new Error("Invalid coverage input path.");
				const digest = hash("sha256", fs.readFileSync(file));
				if (!files.has(digest)) files.set(digest, file);
			}
		}
		return [...files.values()];
	}
}
