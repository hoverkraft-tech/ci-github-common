import fs from "node:fs";
import path from "node:path";

/** Files selected by a producer must stay inside its fresh report directory. */
export class ReportFiles {
	constructor(directory) {
		this.directory = fs.realpathSync(directory);
		this.retained = new Set();
	}

	select(pattern) {
		if (
			typeof pattern !== "string" ||
			path.isAbsolute(pattern) ||
			pattern.split(/[\\/]/).includes("..")
		)
			throw new Error(`Report pattern must be relative: ${pattern}`);
		const files = [...fs.globSync(pattern, { cwd: this.directory })];
		return files.map((file) => this.validate(file));
	}

	validate(file) {
		const absolute = path.join(this.directory, file);
		const actual = fs.realpathSync(absolute);
		if (
			!actual.startsWith(`${this.directory}${path.sep}`) ||
			fs.lstatSync(absolute).isSymbolicLink()
		)
			throw new Error(`Report leaves its directory: ${file}`);
		const stat = fs.statSync(actual);
		if (!stat.isFile() || stat.size === 0 || stat.size > 100 * 1024 * 1024)
			throw new Error(
				`Report must be a nonempty file of at most 100 MiB: ${file}`,
			);
		return absolute;
	}

	retain(file, root) {
		if (this.retained.has(file)) return;
		this.retained.add(file);
		const directory = path.join(root, "native");
		fs.mkdirSync(directory, { recursive: true });
		fs.copyFileSync(
			file,
			path.join(directory, `${this.retained.size}-${path.basename(file)}`),
		);
	}
}
