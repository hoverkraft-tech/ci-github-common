/** Count test executions across runtimes and keep project measurements separate. */
export class CheckSummary {
	constructor(checks) {
		this.checks = checks;
	}

	section(kind) {
		const rows = this.rows(kind);
		const attention = rows.filter((row) => row.attention);
		const successful = rows.filter((row) => !row.attention);
		return {
			count: rows.length,
			hasResults: rows.some((row) => row.hasResults),
			problemChecks: attention.length,
			passedChecks: successful.length,
			attention,
			rows: [...attention, ...successful],
			...Object.fromEntries(
				["passed", "failed", "skipped", "unresolved", "issues"].map((key) => [
					key,
					rows.reduce((total, row) => total + row[key], 0),
				]),
			),
		};
	}

	rows(kind) {
		const selected = this.checks.filter(
			(check) =>
				(kind !== "coverage" && check.kinds?.includes(kind)) ||
				check.reports.some((report) => report.kind === kind),
		);
		const groups = Map.groupBy(selected, (check) =>
			CheckSummary.key(check, kind),
		);
		return [...groups.values()].map((checks) => this.#row(checks, kind));
	}

	static key(check, kind) {
		return JSON.stringify([
			kind,
			check.project,
			check.name,
			Object.entries(check.variant).sort(),
		]);
	}

	static variant(check) {
		return Object.entries(check.variant)
			.map(([key, value]) => `${key}: ${value}`)
			.join(", ");
	}

	#row(checks, kind) {
		const reports = checks.flatMap((check) =>
			check.reports.filter((report) => report.kind === kind),
		);
		const totals = {
			passed: 0,
			failed: 0,
			skipped: 0,
			pending: 0,
			other: 0,
		};
		for (const report of reports)
			for (const key of Object.keys(totals))
				totals[key] += report.summary?.[key] || 0;
		const severity = Math.max(...checks.map((check) => this.#severity(check)));
		const measurements = checks
			.filter((check) => !check.errors.length && check.coverage)
			.map((check) => check.coverage);
		const [first] = measurements;
		const separate = measurements.some((measurement) =>
			[
				"linecoverage",
				"branchcoverage",
				"coveredlines",
				"coverablelines",
				"totalbranches",
			].some((key) => measurement[key] !== first[key]),
		);
		return {
			key: CheckSummary.key(checks[0], kind),
			name: checks[0].name,
			project: checks[0].project === "." ? "Repository" : checks[0].project,
			variant: CheckSummary.variant(checks[0]),
			outcome: ["✅ Passed", "Cancelled", "❌ Failed", "⚠️ Invalid report"][
				severity
			],
			attention: severity > 0,
			hasResults: reports.length > 0,
			executions: checks.length,
			repeated: checks.length > 1,
			...totals,
			unresolved: totals.pending + totals.other,
			issues: reports.reduce(
				(total, report) => total + (report.issues || 0),
				0,
			),
			hasFindingsCount: reports.some((report) => report.issues != null),
			coverage: separate ? null : first,
			separate,
		};
	}

	#severity(check) {
		if (check.errors.length) return 3;
		if (check.outcome === "cancelled") return 1;
		if (
			check.outcome === "failure" ||
			check.reports.some(
				(report) => report.failed || report.summary?.failed > 0,
			)
		)
			return 2;
		return 0;
	}
}
