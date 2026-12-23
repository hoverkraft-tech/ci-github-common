import fs from "node:fs";
import path from "node:path";
import { Collection } from "./Collection.js";
import { PublicationContext } from "./PublicationContext.js";

const languages = ["JavaScript", "TypeScript", "Go", "Python", "PHP"];

export class CollectReports {
	constructor({ core, github, context }) {
		this.core = core;
		this.github = github;
		this.context = context;
	}

	async collect({ directory, lint, tests, coverage, jobResults }) {
		const publication = new PublicationContext(this.github, this.context);
		const sha = publication.sha;
		const collection = new Collection(directory, {
			run: this.context.runId,
			sha,
		});
		const checks = collection.read();
		const reporters = {
			lint: this.reporters(lint, ["annotations", "comment", "code-scanning"]),
			tests: this.reporters(tests, ["annotations", "comment"]),
			coverage: this.reporters(coverage, [
				"auto",
				"github",
				"codecov",
				"coveralls",
				"comment",
			]),
		};
		const staged = collection.stage(checks);
		const pr = this.context.payload.pull_request;
		const writable = publication.writable;
		const header = publication.header;
		let native = false;
		if (
			writable &&
			Object.keys(staged.coverage).length &&
			reporters.coverage.some((value) => ["auto", "github"].includes(value))
		) {
			native = await publication.supportsCoverage();
			if (!native)
				this.core.info(
					"GitHub Code Quality is unavailable; coverage remains available in the report.",
				);
		}
		if (
			native &&
			Object.keys(staged.coverage).some(
				(language) => !languages.includes(language),
			)
		) {
			native = false;
			this.core.warning(
				"Native GitHub coverage requires a supported language from the producer action.",
			);
		}
		const errors = checks.flatMap((check) =>
			check.errors.map((error) => `${check.name}: ${error}`),
		);
		if (
			reporters.coverage.includes("github") &&
			!native &&
			Object.keys(staged.coverage).length
		)
			errors.push(
				"GitHub coverage was explicitly requested but is unavailable for this run.",
			);
		const data = {
			checks,
			reporters,
			...staged,
			sha,
			header,
			native,
			errors,
			jobs: JSON.parse(jobResults),
			comment: Boolean(pr && writable),
		};
		fs.writeFileSync(
			path.join(directory, "collection.json"),
			JSON.stringify(data),
		);
		for (const [key, value] of Object.entries({
			tests: staged.testCount > 0,
			lint: staged.lintCount > 0,
			coverage: Object.values(staged.coverage).flat().join(";"),
			"coverage-types": staged.coverageTypes,
			native,
			comment: data.comment,
			header,
		}))
			this.core.setOutput(key, value);
	}

	reporters(value, supported) {
		const selected = [
			...new Set(
				value
					.split(/\r?\n/)
					.map((item) => item.trim())
					.filter(Boolean),
			),
		];
		if (selected.some((item) => !supported.includes(item)))
			throw new Error(`Supported reporters: ${supported.join(", ")}`);
		return selected;
	}
}
