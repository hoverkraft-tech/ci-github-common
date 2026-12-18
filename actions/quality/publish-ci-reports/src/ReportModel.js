import fs from "node:fs";
import path from "node:path";
import { CheckSummary } from "./CheckSummary.js";
import { ReportDiagnostics } from "./ReportDiagnostics.js";

/** Load the selected attempts, their diagnostics and the merged measurements. */
export class ReportModel {
	constructor(context) {
		this.context = context;
	}

	read({ directory, publicationDirectory, steps }) {
		const data = JSON.parse(
			fs.readFileSync(path.join(directory, "collection.json")),
		);
		const checks = new CheckSummary(data.checks);
		const errors = [
			...data.errors,
			...Object.entries(steps)
				.filter(([, step]) => step.outcome === "failure")
				.map(([name]) => `Publication step failed: ${name}`),
		];
		const jobs = Object.entries(data.jobs).map(([name, job]) => ({
			name,
			result: job.result,
			failed: ["failure", "cancelled"].includes(job.result),
		}));
		const { serverUrl, repo, runId } = this.context;
		const repository = `${serverUrl}/${repo.owner}/${repo.repo}`;
		const diagnostics = new ReportDiagnostics(data.checks);
		const tests = checks.section("test");
		const lint = checks.section("lint");
		const failedValidators = diagnostics.validators.filter(
			(item) => item.failed,
		).length;
		const coverage = this.#coverage(publicationDirectory);
		return {
			...diagnostics,
			tests,
			lint,
			coverage,
			problems: [...lint.attention, ...tests.attention],
			failedValidators,
			passedValidators: diagnostics.validators.length - failedValidators,
			coverageChecks: checks
				.rows("coverage")
				.sort(
					(a, b) =>
						(a.coverage?.linecoverage ?? 101) -
						(b.coverage?.linecoverage ?? 101),
				),
			uncovered: coverage ? this.#uncovered(publicationDirectory) : [],
			jobs: jobs.filter((job) => !job.failed),
			jobFailures: jobs.filter((job) => job.failed),
			errors,
			runUrl: `${repository}/actions/runs/${runId}`,
			sourceUrl: `${repository}/blob/${data.sha}`,
			sha: data.sha.slice(0, 7),
			coverageDestinations: [
				...(data.native ? ["GitHub Code Quality"] : []),
				...data.reporters.coverage
					.filter((value) => ["codecov", "coveralls"].includes(value))
					.map(
						(value) => ({ codecov: "Codecov", coveralls: "Coveralls" })[value],
					),
			].join(", "),
			reporters: data.reporters,
			native: data.native,
		};
	}

	#coverage(directory) {
		const file = path.join(directory, "coverage", "Summary.json");
		if (!fs.existsSync(file)) return null;
		const { summary } = JSON.parse(fs.readFileSync(file));
		if (!(summary?.coverablelines > 0)) return null;
		const metrics = [
			[
				"Lines",
				summary.linecoverage,
				summary.coveredlines,
				summary.coverablelines,
			],
			[
				"Branches",
				summary.branchcoverage,
				summary.coveredbranches,
				summary.totalbranches,
			],
			[
				"Methods",
				summary.methodcoverage,
				summary.coveredmethods,
				summary.totalmethods,
			],
		]
			.filter(([, , , total]) => total > 0)
			.map(([name, rate, covered, total]) => ({
				name,
				rate,
				covered,
				total,
				missed: total - covered,
			}));
		return {
			...summary,
			metrics,
			missed: summary.coverablelines - summary.coveredlines,
		};
	}

	#uncovered(directory) {
		const file = path.join(directory, "coverage", "coverage.cjson");
		if (!fs.existsSync(file)) return [];
		// ReportGenerator's cjson uses status 1 for missed lines and 0 for covered lines.
		return JSON.parse(fs.readFileSync(file))
			.map(({ FilePath, LineCoverageStatus }) => {
				const ranges = [];
				let missed = 0;
				for (const [line, status] of Object.entries(LineCoverageStatus)) {
					const number = Number(line);
					if (status !== 1 || !Number.isSafeInteger(number) || number < 1)
						continue;
					missed++;
					const previous = ranges.at(-1);
					if (previous && number === previous.end + 1) previous.end = number;
					else ranges.push({ start: number, end: number });
				}
				return { file: FilePath, missed, ranges };
			})
			.filter((item) => item.missed)
			.sort((a, b) => b.missed - a.missed);
	}
}
