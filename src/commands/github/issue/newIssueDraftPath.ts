import { join } from "node:path";
import { getStoreDir } from "../../../shared/loadJson";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

const MAX_SLUG_LENGTH = 60;

export function newIssueDraftPath(
	target: IssueRepoTarget,
	title: string,
): string {
	const slug =
		title
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.slice(0, MAX_SLUG_LENGTH)
			.replace(/^-+|-+$/g, "") || "issue";
	return join(
		getStoreDir(),
		"github-issues",
		target.owner,
		target.repo,
		`new-${slug}.md`,
	);
}
