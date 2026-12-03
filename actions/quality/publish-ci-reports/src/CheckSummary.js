/** Group repeated executions within one report category without averaging coverage. */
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
			problemChecks: attention.length,
			passedChecks: successful.length,
			attention,
			successful,
			...Object.fromEntries(
				["passed", "failed", "skipped", "unresolved"].map((key) => [
					key,
					rows.reduce((total, row) => total + row[key], 0),
				]),
			),
		};
	}

	rows(kind) {
		const selected = this.checks.filter((check) =>
			check.reports.some((report) => report.kind === kind),
		);
		const groups = Map.groupBy(selected, (check) =>
			JSON.stringify([
				check.project,
				check.name,
				Object.entries(check.variant).sort(),
			]),
		);
		return [...groups.values()].map((checks) => this.#row(checks, kind));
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
		const measurements = new Set(
			checks
				.filter((check) => check.coverage && !check.errors.length)
				.map((check) => `${check.coverage.linecoverage}%`),
		);
		return {
			name: checks[0].name,
			project: checks[0].project,
			variant:
				Object.entries(checks[0].variant)
					.map(([key, value]) => `${key}: ${value}`)
					.join(", ") || "-",
			outcome: ["✅ Passed", "Cancelled", "❌ Failed", "⚠️ Invalid report"][
				severity
			],
			attention: severity > 0,
			executions: checks.length,
			repeated: checks.length > 1,
			...totals,
			unresolved: totals.pending + totals.other,
			lint: reports.some((report) => report.toolOwned)
				? "Native report"
				: reports.reduce((total, report) => total + (report.issues || 0), 0),
			coverage:
				measurements.size > 1
					? "Separate measurements"
					: [...measurements][0] || "Unavailable",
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
