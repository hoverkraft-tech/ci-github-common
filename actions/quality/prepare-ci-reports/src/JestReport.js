import fs from "node:fs";
import path from "node:path";
import junitOptions from "jest-junit/constants/index.js";
import buildJUnit from "jest-junit/utils/buildJsonResults.js";
import { convertJUnitToCTRFReport } from "junit-to-ctrf";
import xml from "xml";

/** Adapt serialized Jest/Vitest results to jest-junit without executing project hooks. */
export class JestReport {
	constructor(options) {
		this.options = options;
	}

	async convert(value) {
		const options = this.options;
		if (!Array.isArray(value.testResults))
			throw new Error("Expected CTRF or Jest/Vitest JSON.");
		const testResults = value.testResults.map((suite) => {
			if (!Array.isArray(suite.assertionResults))
				throw new Error("Missing Jest assertion results.");
			return {
				...suite,
				testResults: suite.assertionResults.map((test) => ({
					...test,
					status: ["skipped", "todo"].includes(test.status)
						? "pending"
						: test.status,
				})),
				testFilePath: suite.name,
				perfStats: { start: suite.startTime, end: suite.endTime },
				numPassingTests: suite.assertionResults.filter(
					(test) => test.status === "passed",
				).length,
				numFailingTests: suite.assertionResults.filter(
					(test) => test.status === "failed",
				).length,
				numPendingTests: suite.assertionResults.filter((test) =>
					["pending", "skipped", "todo"].includes(test.status),
				).length,
			};
		});
		// Use the library's conversion function, without its project configuration
		// discovery or executable user-property hooks.
		const file = `${options.output}.junit.xml`;
		try {
			const result = buildJUnit({ ...value, testResults }, options.workspace, {
				...junitOptions.DEFAULT_OPTIONS,
				addFileAttribute: "true",
				suiteNameTemplate: "{filepath}",
				reportTestSuiteErrors: "true",
				testCasePropertiesDirectory: path.dirname(options.output),
				testSuitePropertiesDirectory: path.dirname(options.output),
			});
			fs.writeFileSync(file, xml(result, { declaration: true }));
			return await convertJUnitToCTRFReport(file, {
				toolName: options.name,
				log: false,
			});
		} finally {
			fs.rmSync(file, { force: true });
		}
	}
}
