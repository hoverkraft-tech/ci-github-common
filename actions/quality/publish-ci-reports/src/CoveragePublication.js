import fs from "node:fs";
import path from "node:path";

export class CoveragePublication {
	constructor({ core, exec }) {
		this.core = core;
		this.exec = exec;
	}
	async prepare({ directory, publicationDirectory, tool }) {
		const summary = JSON.parse(
			fs.readFileSync(
				path.join(publicationDirectory, "coverage", "Summary.json"),
			),
		).summary;
		if (!(summary?.coverablelines > 0))
			throw new Error(
				"Merged coverage is empty. Check out the tested source before publishing.",
			);
		const data = JSON.parse(
			fs.readFileSync(path.join(directory, "collection.json")),
		);
		const include = [];
		if (data.native) {
			const languages = Object.entries(data.coverage);
			for (const [language, files] of languages) {
				let target = "coverage";
				if (languages.length > 1) {
					target = path.posix.join("github", language.toLowerCase());
					await this.exec.exec(tool, [
						`-reports:${files.join(";")}`,
						`-targetdir:${path.join(publicationDirectory, target)}`,
						"-reporttypes:Cobertura",
						"-verbosity:Warning",
					]);
				}
				include.push({
					provider: "github",
					language,
					label: `ci/${language.toLowerCase()}`,
					file: `${target}/Cobertura.xml`,
				});
			}
		}
		for (const provider of data.reporters.coverage.filter((value) =>
			["codecov", "coveralls"].includes(value),
		))
			include.push({
				provider,
				label: provider,
				file: "coverage/Cobertura.xml",
			});
		for (const { file } of include) {
			const stat = fs.statSync(path.join(publicationDirectory, file));
			if (!stat.isFile() || !stat.size)
				throw new Error(`Expected a nonempty coverage upload file: ${file}`);
		}
		this.core.setOutput("matrix", JSON.stringify({ include }));
		this.core.setOutput("upload", include.length > 0);
	}
}
