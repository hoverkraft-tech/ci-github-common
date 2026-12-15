import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DistributionOptions } from "./DistributionOptions.js";
import { DistributionPackages } from "./DistributionPackages.js";

function fixture(packages, options = {}, actions = Object.keys(packages)) {
	const requests = [];
	const tree = {
		truncated: false,
		tree: Object.keys(packages)
			.map((directory) => ({
				path: directory === "." ? "package.json" : `${directory}/package.json`,
				type: "blob",
				mode: "100644",
				sha: directory,
			}))
			.concat(
				actions.map((directory) => ({
					path: directory === "." ? "action.yml" : `${directory}/action.yml`,
					type: "blob",
					mode: "100644",
				})),
			),
	};
	const github = {
		rest: {
			git: {
				getTree: async (input) => {
					requests.push(input);
					return { data: tree };
				},
				getBlob: async ({ file_sha }) => ({
					data: {
						encoding: "base64",
						content: Buffer.from(JSON.stringify(packages[file_sha])).toString(
							"base64",
						),
					},
				}),
			},
		},
	};
	return {
		tree,
		requests,
		packages: new DistributionPackages(
			github,
			{ owner: "owner", repo: "repo" },
			new DistributionOptions(options),
		),
	};
}
const bundled = { scripts: { build: "build" } };

describe("DistributionPackages", () => {
	it("discovers nested action packages, excludes installed/generated manifests and non-bundled packages", async () => {
		// Arrange
		const { packages, requests } = fixture({
			"actions/z": bundled,
			"actions/group/a": bundled,
			"actions/group/a/node_modules/dependency": bundled,
			"actions/group/a/dist/dependency": bundled,
			"actions/.hidden": bundled,
			"tests/fixture": bundled,
			".": { scripts: { test: "test" } },
			"actions/plain": { scripts: { test: "test" } },
		});

		// Act
		const directories = await packages.discover("revision");

		// Assert
		assert.deepEqual(directories, ["actions/group/a", "actions/z"]);
		assert.equal(requests[0].tree_sha, "revision");
	});

	it("discovers a standalone root action", async () => {
		assert.deepEqual(
			await fixture({ ".": bundled }).packages.discover("revision"),
			["."],
		);
	});

	it("default discovery excludes application builds without an action manifest", async () => {
		// Arrange
		const { packages } = fixture({ ".": bundled, "actions/a": bundled }, {}, [
			"actions/a",
		]);

		// Act
		const directories = await packages.discover("revision");

		// Assert
		assert.deepEqual(directories, ["actions/a"]);
	});

	for (const outputDirectory of [
		"actions/a/dist\nactions/b/dist",
		"actions/**/dist",
	]) {
		it(`excludes generated package manifests selected by ${outputDirectory}`, async () => {
			// Arrange
			const { packages } = fixture(
				{
					".": bundled,
					"actions/a/dist": bundled,
					"actions/b/dist/nested": bundled,
				},
				{ outputDirectory },
			);
			// Act
			const directories = await packages.discover("revision");
			// Assert
			assert.deepEqual(directories, ["."]);
		});
	}

	it("glob overrides select custom directories without duplicate matches", async () => {
		// Arrange
		const { packages } = fixture(
			{ "custom/a": bundled, "custom/b": bundled, "actions/other": bundled },
			{ workingDirectories: "custom/*\ncustom/a" },
		);

		// Act
		const directories = await packages.discover("revision");

		// Assert
		assert.deepEqual(directories, ["custom/a", "custom/b"]);
	});

	it("explicit directories retain their allowlist without reading repository manifests", async () => {
		// Arrange
		const { packages, requests } = fixture(
			{},
			{ workingDirectories: "custom/a" },
		);

		// Act
		const directories = await packages.discover("revision");

		// Assert
		assert.deepEqual(directories, ["custom/a"]);
		assert.deepEqual(requests, []);
	});

	it("no eligible packages yields an empty matrix", async () => {
		assert.deepEqual(
			await fixture({
				"actions/a": { scripts: { build: "" } },
			}).packages.discover("revision"),
			[],
		);
	});

	it("discovery honors a configured build script", async () => {
		// Arrange
		const { packages } = fixture(
			{ "actions/a": { scripts: { bundle: "bundle" } } },
			{ buildScript: "bundle" },
		);

		// Act
		const directories = await packages.discover("revision");

		// Assert
		assert.deepEqual(directories, ["actions/a"]);
	});

	it("rejects truncated trees, manifest symlinks and overlapping output scopes", async () => {
		// Arrange
		const { packages, tree } = fixture({ "actions/a": bundled });
		tree.truncated = true;

		// Act and assert
		await assert.rejects(packages.discover("revision"), /truncated/);
		tree.truncated = false;
		tree.tree[0].mode = "120000";
		await assert.rejects(packages.discover("revision"), /regular package/);
		await assert.rejects(
			fixture({ ".": bundled, "actions/a": bundled }).packages.discover(
				"revision",
			),
			/Overlapping/,
		);
	});

	for (const pattern of [
		"../*",
		"/actions/*",
		"actions/**/../*",
		"actions/.hidden/*",
		"actions/**\\bad",
		"!actions/*",
	]) {
		it(`rejects unsafe directory pattern ${pattern}`, () => {
			assert.throws(
				() => new DistributionOptions({ workingDirectories: pattern }),
				/Invalid working directory/,
			);
		});
	}
});
