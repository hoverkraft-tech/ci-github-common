import fs from "node:fs";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";

/** Identify native report envelopes; the existing converters validate their contents. */
export class ReportDiscovery {
	constructor(files) {
		this.files = files;
	}

	scan(root, errors) {
		const reports = [];
		for (const relative of fs.globSync("**/*", { cwd: this.files.directory })) {
			const stat = fs.lstatSync(path.join(this.files.directory, relative));
			if (stat.isDirectory() || stat.size === 0) continue;
			if (!/\.(json|xml|sarif|info|lcov|rdjson|txt|log|md)$/i.test(relative))
				continue;
			let file;
			try {
				file = this.files.validate(relative);
				const formats = this.#identify(file);
				for (const format of formats) reports.push({ file, ...format });
			} catch (error) {
				if (file) this.files.retain(file, root);
				errors.push(`${relative}: ${error.message}`);
			}
		}
		return reports;
	}

	#identify(file) {
		const content = fs.readFileSync(file, "utf8").trimStart();
		if (content.startsWith("{") || content.startsWith("["))
			return this.#json(JSON.parse(content));
		if (content.startsWith("<")) return this.#xml(content);
		if (/^SF:/m.test(content)) return [{ kind: "coverage" }];
		if (path.basename(file) === "super-linter-summary.md")
			return [{ kind: "lint" }];
		if (
			path.basename(file).includes("astro") &&
			[".txt", ".log"].includes(path.extname(file))
		)
			return [{ kind: "lint" }];
		return [];
	}

	#json(value) {
		if (Array.isArray(value))
			return value.length === 0 ||
				value.some(
					(item) =>
						item &&
						typeof item === "object" &&
						("filePath" in item || "messages" in item),
				)
				? [{ kind: "lint" }]
				: [];
		const reports = [];
		if (value.results || "testResults" in value) reports.push({ kind: "test" });
		if (
			"coverageMap" in value ||
			Object.values(value).some(
				(item) => item && typeof item === "object" && "statementMap" in item,
			)
		)
			reports.push({ kind: "coverage" });
		if ("runs" in value) reports.push({ kind: "lint", format: "sarif" });
		if ("diagnostics" in value)
			reports.push({ kind: "lint", format: "rdjson" });
		return reports;
	}

	#xml(content) {
		if (/<!ENTITY/i.test(content)) throw new Error("Unsafe report XML.");
		const document = new XMLParser({
			processEntities: false,
			ignoreDeclaration: true,
			ignorePiTags: true,
		}).parse(content);
		const root = Object.keys(document)[0];
		if (["testsuite", "testsuites"].includes(root)) return [{ kind: "test" }];
		if (root === "checkstyle") return [{ kind: "lint", format: "checkstyle" }];
		if (["coverage", "report", "CoverageSession"].includes(root))
			return [{ kind: "coverage" }];
		return [];
	}
}
