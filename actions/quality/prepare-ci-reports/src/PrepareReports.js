import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CoverageReports } from "./CoverageReports.js";
import { LintReports } from "./LintReports.js";
import { ReportDiscovery } from "./ReportDiscovery.js";
import { ReportFiles } from "./ReportFiles.js";
import { TestReports } from "./TestReports.js";

export class PrepareReports {
	constructor({ core, exec, context }) {
		this.core = core;
		this.exec = exec;
		this.context = context;
	}

	async prepare({
		directory,
		definition,
		outcome,
		workspace,
		temporaryDirectory,
	}) {
		const check = JSON.parse(definition);
		if (!check.name || !Array.isArray(check.reports) || !check.reports.length)
			throw new Error(
				"A report definition needs a name and nonempty reports array.",
			);
		const project = check.project || ".";
		if (path.isAbsolute(project) || project.split(/[\\/]/).includes(".."))
			throw new Error("Project must be repository-relative.");
		if (!["success", "failure", "cancelled"].includes(outcome))
			throw new Error("A command outcome is required.");
		const root = fs.mkdtempSync(
			path.join(temporaryDirectory, "prepared-ci-reports-"),
		);
		const bundle = {
			version: 1,
			name: check.name,
			project,
			variant: check.variant || {},
			pathMapping: check["path-mapping"],
			subject: check.subject,
			outcome,
			kinds: [...new Set(check.reports.map(({ kind }) => kind))],
			run: String(this.context.runId),
			attempt: process.env.GITHUB_RUN_ATTEMPT || "1",
			sha: this.context.payload.pull_request?.head.sha || this.context.sha,
			reports: [],
			errors: [],
		};
		if (check.source?.sha && check.source.sha !== bundle.sha)
			throw new Error("Report source does not match this workflow commit.");
		const options = {
			workspace,
			project,
			mapping: check["path-mapping"],
			name: check.name,
			variant: bundle.variant,
		};
		await this.#collect(
			directory || root,
			root,
			check.reports,
			bundle,
			options,
		);
		bundle.artifactName = `ci-report-${bundle.attempt}-${this.context.job}-${randomUUID()}`;
		fs.writeFileSync(path.join(root, "report.json"), JSON.stringify(bundle));
		this.core.setOutput("directory", root);
		this.core.setOutput("source-directory", path.join(workspace, project));
		this.core.setOutput("artifact-name", bundle.artifactName);
		this.core.setOutput(
			"coverage",
			bundle.reports
				.filter((item) => item.kind === "coverage")
				.map((item) => path.join(root, item.file))
				.join(";"),
		);
		return { root, bundle };
	}

	async #collect(directory, root, selectors, bundle, options) {
		const files = new ReportFiles(directory);
		const converters = {
			test: new TestReports(options),
			lint: new LintReports(options, this.exec),
			coverage: new CoverageReports(options, this.exec),
		};
		const selected = new Set();
		const discovered = selectors.some(
			(selector) => selector.pattern === undefined,
		)
			? new ReportDiscovery(files).scan(root, bundle.errors)
			: [];
		for (const selector of selectors) {
			try {
				if (!["test", "lint", "coverage"].includes(selector.kind))
					throw new Error(`Unsupported report kind: ${selector.kind}`);
				const matches =
					selector.pattern === undefined
						? discovered.filter((report) => report.kind === selector.kind)
						: files.select(selector.pattern).map((file) => ({ file }));
				if (!matches.length && !selector.optional)
					throw new Error(
						`Missing required ${selector.kind} report${selector.pattern ? `: ${selector.pattern}` : " in the command's report directory"}.`,
					);
				for (const match of matches) {
					const { file } = match;
					const key = `${selector.kind}:${file}`;
					if (selected.has(key)) continue;
					selected.add(key);
					const number = bundle.reports.length;
					const target = path.join(root, `${selector.kind}-${number}`);
					files.retain(file, root);
					try {
						const entry = await converters[selector.kind].convert(
							file,
							target,
							{ ...match, ...selector },
						);
						bundle.reports.push({
							kind: selector.kind,
							...entry,
							file: path.basename(entry.file),
							language: selector.language,
						});
					} catch (error) {
						bundle.errors.push(`${path.basename(file)}: ${error.message}`);
					}
				}
			} catch (error) {
				bundle.errors.push(error.message);
			}
		}
	}

	async finish(
		directory,
		coverageOutcome,
		tool,
		sourceDirectory,
		workspace = process.env.GITHUB_WORKSPACE,
	) {
		const file = path.join(directory, "report.json");
		const bundle = JSON.parse(fs.readFileSync(file));
		await new CoverageReports(
			{ workspace, project: bundle.project, mapping: bundle.pathMapping },
			this.exec,
		).finalize(directory, bundle, coverageOutcome, tool, sourceDirectory);
		fs.writeFileSync(file, JSON.stringify(bundle));
		this.core.setOutput("errors", JSON.stringify(bundle.errors));
		this.core.setOutput("outcome", bundle.outcome);
		this.core.setOutput(
			"failed",
			bundle.reports.some(
				(report) => report.summary?.failed > 0 || report.failed,
			),
		);
	}
}
