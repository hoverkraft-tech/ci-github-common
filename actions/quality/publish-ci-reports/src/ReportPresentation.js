import fs from "node:fs";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";
import Handlebars from "handlebars";
import { ReportModel } from "./ReportModel.js";

// Leave room for the workflow's publication warning and the sticky comment marker.
const commentBytes = 60_000;
const summaryBytes = 480_000;

export class ReportPresentation {
	constructor({ core, context }) {
		this.core = core;
		this.context = context;
	}

	async render({ directory, publicationDirectory, template, steps }) {
		const model = new ReportModel(this.context).read({
			directory,
			publicationDirectory,
			steps,
		});
		const render = Handlebars.compile(fs.readFileSync(template, "utf8"));
		const helpers = {
			text: (value) => this.#text(value),
			source: (item) => this.#source(model.sourceUrl, item.file, item.line),
			range: (file, { start, end }) =>
				this.#source(model.sourceUrl, file, start, end),
			subtract: (total, covered) => total - covered,
		};
		this.#write(
			publicationDirectory,
			"summary",
			this.#fit(render, helpers, model, summaryBytes),
		);
		this.#write(
			publicationDirectory,
			"comment",
			this.#fit(render, helpers, this.#comment(model), commentBytes),
		);
		if (model.errors.length) this.core.setFailed(model.errors.join("\n"));
	}

	#comment(model) {
		const { lint, tests, coverage } = model.reporters;
		const showLint = lint.includes("comment");
		const showTests = tests.includes("comment");
		const external = coverage.some((value) =>
			["codecov", "coveralls"].includes(value),
		);
		const showCoverage =
			!external &&
			(coverage.includes("comment") ||
				(coverage.includes("auto") && !model.native));
		return {
			...model,
			comment: true,
			coverage: showCoverage ? model.coverage : null,
			failures: model.failures.filter(({ kind }) =>
				kind === "lint" ? showLint : showTests,
			),
			nativeReports: showLint ? model.nativeReports : [],
			validators: showLint ? model.validators : [],
			findings: showLint ? model.findings : [],
			skipped: showTests ? model.skipped : [],
			flaky: showTests ? model.flaky : [],
		};
	}

	#fit(render, helpers, model, limit) {
		// Drop long lists first, then reduce the number of complete failure sections.
		// Cutting rendered Markdown can leave a table, code block or accordion open.
		for (const count of [Infinity, 20, 5, 1]) {
			const shortened = Number.isFinite(count);
			const compact = count < 20;
			// Avoid expanding thousands of URLs or failure blocks that cannot fit.
			if (
				!shortened &&
				(model.failures.length * 80 > limit ||
					(model.coverage &&
						model.uncovered.reduce((sum, item) => sum + item.ranges.length, 0) *
							model.sourceUrl.length >
							limit))
			)
				continue;
			const view = {
				...model,
				compact,
				shortened,
				empty:
					!model.lint.count &&
					!model.tests.count &&
					!model.coverage &&
					!model.coverageDestinations,
			};
			if (shortened) {
				for (const key of ["errors", "jobFailures", "failures"])
					view[key] = model[key].slice(0, count);
				view.uncovered = model.uncovered.slice(0, count).map((item) => ({
					...item,
					ranges: item.ranges.slice(0, 5),
					more: item.ranges.length > 5,
				}));
				for (const key of ["nativeReports", "findings", "skipped", "flaky"])
					view[key] = [];
			}
			// A failed check without a diagnostic must still be visible.
			const detailed = new Set(view.failures.map((entry) => entry.key));
			view.problems = model.problems
				.filter((row) => !detailed.has(row.key))
				.slice(0, count);
			view.attention = view.problems.length || view.failures.length;
			const max = shortened ? 1500 : model.comment ? 4000 : 16000;
			const excerpt = (value) =>
				this.#clip(
					stripVTControlCharacters(String(value)),
					max,
					"\n... (shortened, see workflow artifacts)",
				);
			const markdown = render(view, { helpers: { ...helpers, excerpt } });
			if (Buffer.byteLength(markdown) <= limit) return markdown;
		}
		return `## CI report\n\nReport too large to display. [View the workflow run and artifacts](${model.runUrl}).\n`;
	}

	#clip(value, max, suffix = "...") {
		return value.length > max
			? value.slice(0, max).toWellFormed() + suffix
			: value;
	}

	#text(value) {
		const text = this.#clip(String(value ?? ""), 512).replace(/[\r\n]+/g, " ");
		const escaped = Handlebars.escapeExpression(text).replace(
			/[\\*_{}[\]()|@]/g,
			(character) => `&#${character.charCodeAt(0)};`,
		);
		return new Handlebars.SafeString(escaped);
	}

	#source(base, path, line, end) {
		if (!path) return "";
		const file = String(path).replace(/^\.\//, "");
		const parts = file.split("/");
		const valid = (number) => Number.isSafeInteger(number) && number > 0;
		const range = valid(end) && end > line;
		const location = valid(line) ? `#L${line}${range ? `-L${end}` : ""}` : "";
		const title = end
			? `${line}${range ? `-${end}` : ""}`
			: `${file}${location ? `:${line}` : ""}`;
		if (
			file.length > 512 ||
			parts.some((part) => !part || part === "." || part === "..") ||
			/[\\\r\n]/.test(file)
		)
			return this.#text(title);
		const url = parts
			.map((part) =>
				encodeURIComponent(part.toWellFormed())
					.replaceAll("(", "%28")
					.replaceAll(")", "%29"),
			)
			.join("/");
		return new Handlebars.SafeString(
			`[${this.#text(title)}](${base}/${url}${location})`,
		);
	}

	#write(directory, name, markdown) {
		const file = `${name}.md`;
		fs.writeFileSync(path.join(directory, file), markdown);
		this.core.setOutput(`${name}-file`, file);
	}
}
