import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

class DistributionArtifacts {
	constructor(options, outputs) {
		this.options = options;
		this.outputs = outputs;
	}

	read(directory, workspace, packages) {
		assert(path.isAbsolute(workspace), "Expected an absolute build workspace");
		const prefix = path.relative(path.parse(workspace).root, workspace);
		const outputs = packages.flatMap((entry) => this.outputs.paths(entry));
		const found = new Set();
		const files = [];
		this.bytes = 0;
		// download-artifact flattens a single artifact and separates multiple artifacts.
		const roots = fs.existsSync(path.join(directory, prefix))
			? [directory]
			: fs
					.readdirSync(directory)
					.sort()
					.map((name) => path.join(directory, name));
		for (const root of roots) {
			this.requireDirectory(root);
			const built = path.join(root, prefix);
			const selected = outputs.filter((output) =>
				fs.existsSync(path.join(built, output)),
			);
			if (!selected.length) continue;
			assert.equal(
				packages.filter((entry) =>
					this.outputs.paths(entry).some((output) => selected.includes(output)),
				).length,
				1,
				"A build artifact must contain one package",
			);
			// Validate ancestors before traversing any downloaded output.
			for (const output of selected) {
				assert(!found.has(output), `Duplicate build output: ${output}`);
				let parent = root;
				for (const part of `${prefix}/${output}`.split("/")) {
					parent = path.join(parent, part);
					this.requireDirectory(parent);
				}
				found.add(output);
			}
			const entries = [];
			this.walk(built, "", entries);
			assert(
				entries.every((file) =>
					selected.some((output) => file.path.startsWith(`${output}/`)),
				),
				"File outside allowed distributions",
			);
			files.push(...entries);
		}
		assert(
			files.length > 0 && files.length <= 1000,
			"Invalid distribution file count",
		);
		const names = new Set(files.map((file) => file.path));
		for (const output of outputs) {
			assert(
				found.has(output) &&
					this.options.requiredFiles.every((name) =>
						names.has(`${output}/${name}`),
					) &&
					files.some((file) => file.path.startsWith(`${output}/`)),
				"Missing required distribution files; rerun all CI jobs",
			);
		}
		return files;
	}

	requireDirectory(directory) {
		const stat = fs.lstatSync(directory);
		assert(
			stat.isDirectory() && !stat.isSymbolicLink(),
			"Distribution symlinks are unsupported; expected a directory",
		);
	}

	walk(root, relative, files) {
		for (const entry of fs.readdirSync(path.join(root, relative), {
			withFileTypes: true,
		})) {
			const name = relative ? `${relative}/${entry.name}` : entry.name;
			assert(this.options.safePath(name), "Unsafe distribution path");
			assert(!entry.isSymbolicLink(), "Distribution symlinks are unsupported");
			if (entry.isDirectory()) {
				this.walk(root, name, files);
				continue;
			}
			assert(entry.isFile(), "Expected a regular distribution file");
			const filename = path.join(root, name);
			const stat = fs.statSync(filename);
			this.bytes += stat.size;
			assert(
				stat.size <= 50 * 1024 * 1024 && this.bytes <= this.options.maxBytes,
				"Distribution artifacts exceed size limit",
			);
			assert(files.length < 1000, "Invalid distribution file count");
			files.push({
				path: name,
				contents: fs.readFileSync(filename).toString("base64"),
			});
		}
	}
}

export { DistributionArtifacts };
