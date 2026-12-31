import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import type { AssistConfig } from "../../shared/types";
import { docsApprovalRepo } from "../docsApproval/docsApprovalRepo";
import { getDocsApprovalPath } from "../docsApproval/getDocsApprovalPath";
import { gitTopLevel } from "../docsApproval/gitTopLevel";
import { listStagedDocsPages } from "../docsApproval/listStagedDocsPages";
import { mergeInProgress } from "./mergeInProgress";

export function refuseUnapprovedDocs({ docs }: AssistConfig): void {
	const globs = docs?.requireApproval ?? [];
	if (globs.length === 0) return;
	const root = gitTopLevel();
	const staged = listStagedDocsPages(globs, root);
	if (staged.length === 0) return;
	const repo = docsApprovalRepo(root);
	const unapproved = staged.filter(
		(page) => !existsSync(getDocsApprovalPath(repo, page)),
	);
	if (unapproved.length === 0) return;

	console.error(
		"Error: refusing to commit — the user has not approved these docs pages as staged:",
	);
	for (const { path, change } of unapproved)
		console.error(`  ${path} (${change})`);
	console.error(
		"Run `assist ask-docs --title '<title>' --body - < <file>`, with links to preview the pages in the body, then re-run the commit once the user approves. It asks about the pages as they are in the working tree, and editing one afterwards means asking again.",
	);
	if (mergeInProgress(root)) {
		console.error(
			"Do not unstage them to conclude the merge without them: that would drop the other side's changes to those pages. Nothing was committed or pushed.",
		);
		process.exit(1);
	}
	const paths = unapproved.map(({ path }) =>
		JSON.stringify(relative(process.cwd(), join(root, path))),
	);
	console.error(
		`To commit everything else first, unstage them with \`git restore --staged -- ${paths.join(" ")}\` and leave them out of the files you pass. Nothing was committed or pushed.`,
	);
	process.exit(1);
}
