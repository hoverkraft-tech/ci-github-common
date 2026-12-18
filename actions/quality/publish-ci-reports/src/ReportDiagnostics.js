import fs from "node:fs";
import { CheckSummary } from "./CheckSummary.js";
import { Collection } from "./Collection.js";

/** Keep each diagnostic attached to the execution that produced it. */
export class ReportDiagnostics {
	failures = [];
	validators = [];
	nativeReports = [];
	findings = [];
	skipped = [];
	flaky = [];

	constructor(checks) {
		for (const check of checks) {
			const context = [
				check.project !== "." && check.project,
				CheckSummary.variant(check),
			]
				.filter(Boolean)
				.join(" · ");
			for (const report of check.reports) {
				const origin = {
					key: CheckSummary.key(check, report.kind),
					kind: report.kind,
					name: check.name,
					context,
				};
				if (report.kind === "lint" && report.toolOwned) {
					this.#tool(check, report, origin);
				} else if (report.file && ["lint", "test"].includes(report.kind)) {
					const data = JSON.parse(
						fs.readFileSync(Collection.file(check, report.file)),
					);
					if (report.kind === "test") this.#tests(data.results.tests, origin);
					else this.#lint(data.diagnostics || [], origin);
				}
			}
		}
	}

	#tool(check, report, origin) {
		if (!report.validators?.length) {
			// A summary-only producer can still provide evidence. Never inject its Markdown.
			const target =
				check.outcome === "failure" ? this.failures : this.nativeReports;
			target.push({
				...origin,
				title: "Lint output",
				output: fs.readFileSync(Collection.file(check, report.file), "utf8"),
			});
			return;
		}
		for (const { name, failed, output } of report.validators) {
			this.validators.push({ ...origin, validator: name, failed });
			if (!failed) continue;
			// Some tools print "path:line:column", others put the location on the next line.
			const location = output?.match(
				/^([^\n:]+?\.[\w-]+)(?::|\n[ \t]*)(\d+):\d+/m,
			);
			this.failures.push({
				...origin,
				title: name,
				output,
				file: location?.[1],
				line: Number(location?.[2]),
			});
		}
	}

	#lint(diagnostics, origin) {
		for (const item of diagnostics) {
			const finding = {
				...origin,
				severity: item.severity || "NOTICE",
				title: item.code?.value || "Finding",
				file: item.location?.path,
				line: item.location?.range?.start?.line,
				output: item.message,
			};
			if (finding.severity === "ERROR") this.failures.push(finding);
			else this.findings.push(finding);
		}
	}

	#tests(tests, origin) {
		for (const test of tests) {
			if (!["failed", "skipped"].includes(test.status) && !test.flaky) continue;
			const title = [test.suite, test.name].flat().filter(Boolean).join(" › ");
			const entry = {
				...origin,
				title,
				file: test.filePath,
				line: test.line,
				duration: test.duration,
			};
			if (test.status === "failed") {
				const assertions = (test.assertionFailures || []).flatMap((failure) => [
					failure.message,
					failure.expected != null && `Expected: ${failure.expected}`,
					failure.actual != null && `Received: ${failure.actual}`,
					failure.trace,
				]);
				const output = [
					...new Set([test.message, ...assertions, test.trace].filter(Boolean)),
				].join("\n");
				this.failures.push({ ...entry, output });
			} else if (test.status === "skipped") this.skipped.push(entry);
			else this.flaky.push(entry);
		}
	}
}
