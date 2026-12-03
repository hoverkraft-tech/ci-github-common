import fs from "node:fs";
import path from "node:path";
import Handlebars from "handlebars";
import { CheckSummary } from "./CheckSummary.js";
import { Collection } from "./Collection.js";

/** Load normalized report data and escape producer text for the Markdown views. */
export class ReportModel {
	constructor(context) {
		this.context = context;
	}

	read({ directory, publicationDirectory, testSummary, steps }) {
		const data = JSON.parse(
			fs.readFileSync(path.join(directory, "collection.json")),
		);
		const checks = new CheckSummary(
			data.checks.map((check) => ({
				...check,
				name: this.#escape(check.name),
				project: this.#escape(check.project),
				variant: Object.fromEntries(
					Object.entries(check.variant).map(([key, value]) => [
						this.#escape(key),
						this.#escape(value),
					]),
				),
			})),
		);
		const errors = [
			...data.errors,
			...Object.entries(steps)
				.filter(([, step]) => step.outcome === "failure")
				.map(([name]) => `Publication step failed: ${name}`),
		].map((value) => this.#escape(value));
		const jobs = Object.entries(data.jobs).map(([name, job]) => ({
			name: this.#escape(name),
			result: this.#escape(job.result),
			failed: ["failure", "cancelled"].includes(job.result),
		}));
		const model = {
			tests: checks.section("test"),
			lint: checks.section("lint"),
			coverageChecks: checks.rows("coverage"),
			jobs: jobs.filter((job) => !job.failed),
			jobFailures: jobs.filter((job) => job.failed),
			errors,
			runUrl: `${this.context.serverUrl}/${this.context.repo.owner}/${this.context.repo.repo}/actions/runs/${this.context.runId}`,
			sha: data.sha.slice(0, 7),
			testDetails: testSummary || "",
			coverage: this.#coverage(publicationDirectory),
			toolSummaries: this.#toolSummaries(data.checks),
			findings: this.#findings(directory),
			coverageDestinations: [
				...(data.native ? ["GitHub Code Quality"] : []),
				...data.reporters.coverage
					.filter((value) => ["codecov", "coveralls"].includes(value))
					.map(
						(value) => ({ codecov: "Codecov", coveralls: "Coveralls" })[value],
					),
			].join(", "),
		};
		model.findingCount = model.findings.length;
		model.findings = model.findings.slice(0, 50);
		return { ...model, reporters: data.reporters, native: data.native };
	}

	#coverage(directory) {
		const file = path.join(directory, "coverage", "Summary.json");
		if (!fs.existsSync(file)) return null;
		const { summary } = JSON.parse(fs.readFileSync(file));
		return summary?.coverablelines > 0 ? summary : null;
	}

	#findings(directory) {
		return [...fs.globSync("lint/*.json", { cwd: directory })].flatMap((file) =>
			(
				JSON.parse(fs.readFileSync(path.join(directory, file))).diagnostics ||
				[]
			).map((item) => ({
				severity: this.#escape(item.severity || "NOTICE"),
				message: this.#escape(item.message),
				file: this.#escape(item.location?.path || ""),
				line: item.location?.range?.start?.line || "",
			})),
		);
	}

	#toolSummaries(checks) {
		return checks.flatMap((check) =>
			check.reports
				.filter((report) => report.toolOwned)
				.map((report) => ({
					name: this.#escape(check.name),
					markdown: fs.readFileSync(
						Collection.file(check, report.file),
						"utf8",
					),
				})),
		);
	}

	#escape(value) {
		return Handlebars.escapeExpression(String(value))
			.replace(/[\\*_{}[\]()|@]/g, "\\$&")
			.replace(/\r?\n/g, " ");
	}
}
