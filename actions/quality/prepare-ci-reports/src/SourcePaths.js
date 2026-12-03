import fs from "node:fs";
import path from "node:path";

export class SourcePaths {
	constructor(options) {
		this.options = options;
	}

	resolve(filename, required = false) {
		const { workspace, project, mapping = {} } = this.options;
		if (!filename) return "";
		let input = filename.replaceAll("\\", "/").replace(/^file:\/\//, "");
		const prefix = Object.keys(mapping)
			.sort((a, b) => b.length - a.length)
			.find((value) => input === value || input.startsWith(`${value}/`));
		if (prefix)
			input = path.join(workspace, mapping[prefix], input.slice(prefix.length));
		const candidates = [
			...new Set([
				path.resolve(workspace, project, input),
				path.resolve(workspace, input),
			]),
		]
			.filter((file) => fs.existsSync(file) && fs.statSync(file).isFile())
			.map((file) =>
				path.relative(fs.realpathSync(workspace), fs.realpathSync(file)),
			);
		const valid = candidates.filter(
			(file) =>
				file !== ".." &&
				!file.startsWith(`..${path.sep}`) &&
				!path.isAbsolute(file),
		);
		if (valid.length !== 1) {
			if (required)
				throw new Error(
					`Source must resolve to one repository file: ${filename}`,
				);
			return "";
		}
		return valid[0].split(path.sep).join("/");
	}
}
