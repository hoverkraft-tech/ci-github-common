import crypto from "node:crypto";

/** GitHub identity and permissions for publishing this workflow's evidence. */
export class PublicationContext {
	constructor(github, context) {
		this.github = github;
		this.context = context;
	}

	get sha() {
		return this.context.payload.pull_request?.head.sha || this.context.sha;
	}

	get writable() {
		const pullRequest = this.context.payload.pull_request;
		return (
			!pullRequest ||
			pullRequest.head.repo.full_name ===
				`${this.context.repo.owner}/${this.context.repo.repo}`
		);
	}

	get header() {
		const workflow = (
			process.env.GITHUB_WORKFLOW_REF || this.context.workflow
		).split("@")[0];
		return `ci-reports-${crypto.createHash("sha256").update(workflow).digest("hex").slice(0, 12)}`;
	}

	async supportsCoverage() {
		try {
			await this.github.request(
				"GET /repos/{owner}/{repo}/code-quality/findings",
				{ ...this.context.repo, per_page: 1 },
			);
			return true;
		} catch (error) {
			if (![403, 404].includes(error.status)) throw error;
			return false;
		}
	}
}
