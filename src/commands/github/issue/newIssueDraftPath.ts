import { createHash } from "node:crypto";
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
	/* why: previews for different titles stay open together, and titles that
	 * slug alike must not overwrite each other's draft. */
	const hash = createHash("sha256").update(title).digest("hex").slice(0, 8);
	return join(
		getStoreDir(),
		"github-issues",
		target.owner,
		target.repo,
		`new-${slug}-${hash}.md`,
	);
}
