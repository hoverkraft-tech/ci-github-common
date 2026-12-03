import fs from "node:fs";
import path from "node:path";
import Handlebars from "handlebars";
import { ReportModel } from "./ReportModel.js";

export class ReportPresentation {
	constructor({ core, context }) {
		this.core = core;
		this.context = context;
	}

	async render({
		directory,
		publicationDirectory,
		template,
		testSummary,
		steps,
	}) {
		const model = new ReportModel(this.context).read({
			directory,
			publicationDirectory,
			testSummary,
			steps,
		});
		const render = Handlebars.compile(fs.readFileSync(template, "utf8"), {
			noEscape: true,
		});
		this.#write(publicationDirectory, "summary", render(model));
		const commentModel = {
			...model,
			omitCoverage: !(
				model.reporters.coverage.includes("comment") ||
				(model.reporters.coverage.includes("auto") &&
					!model.native &&
					!model.reporters.coverage.some((value) =>
						["codecov", "coveralls"].includes(value),
					))
			),
			testDetails: model.reporters.tests.includes("comment")
				? model.testDetails
				: "",
			toolSummaries: model.reporters.lint.includes("comment")
				? model.toolSummaries
				: [],
			findings: model.reporters.lint.includes("comment") ? model.findings : [],
		};
		let comment = render(commentModel);
		if (comment.length > 60000)
			comment = render({
				...commentModel,
				testDetails: "",
				toolSummaries: [],
				findings: [],
				coverageChecks: [],
				jobs: [],
				tests: {
					...model.tests,
					successful: [],
					attention: model.tests.attention.slice(0, 20),
				},
				lint: {
					...model.lint,
					successful: [],
					attention: model.lint.attention.slice(0, 20),
				},
				truncated: true,
			});
		if (comment.length > 60000)
			throw new Error(
				"The compact PR report exceeds GitHub's comment limit. Full results are in the workflow summary.",
			);
		this.#write(publicationDirectory, "comment", comment);
		if (model.errors.length) this.core.setFailed(model.errors.join("\n"));
	}

	#write(directory, name, markdown) {
		const file = `${name}.md`;
		fs.writeFileSync(path.join(directory, file), markdown);
		this.core.setOutput(`${name}-file`, file);
	}
}
