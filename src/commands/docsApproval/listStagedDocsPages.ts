import type { DocsPage } from "./docsApprovalSchema";
import { matchesDocsGlobs } from "./matchesDocsGlobs";
import { runGit } from "./runGit";

function toPage(meta: string, path: string): DocsPage {
	const [, , oldBlob, newBlob, status] = meta.split(" ");
	if (status === "D")
		return { path, change: "deleted", content: `deleted:${oldBlob}` };
	return {
		path,
		change: status === "A" ? "added" : "changed",
		content: newBlob,
	};
}

export function listStagedDocsPages(
	globs: string[],
	root: string,
	indexFile?: string,
): DocsPage[] {
	const fields = runGit(
		["diff", "--cached", "--raw", "--no-renames", "--no-abbrev", "-z"],
		{ cwd: root, indexFile },
	).split("\0");
	const pages: DocsPage[] = [];
	for (let i = 0; i + 1 < fields.length; i += 2)
		if (matchesDocsGlobs(fields[i + 1], globs))
			pages.push(toPage(fields[i], fields[i + 1]));
	return pages;
}
