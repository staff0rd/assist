import { mergeInProgress } from "../commit/mergeInProgress";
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

type Index = { globs: string[]; root: string; indexFile?: string };

function diffIndex(
	{ globs, root, indexFile }: Index,
	commit?: string,
): DocsPage[] {
	const fields = runGit(
		[
			"diff",
			"--cached",
			"--raw",
			"--no-renames",
			"--no-abbrev",
			"-z",
			...(commit ? [commit] : []),
			"--",
		],
		{ cwd: root, indexFile },
	).split("\0");
	const pages: DocsPage[] = [];
	for (let i = 0; i + 1 < fields.length; i += 2)
		if (matchesDocsGlobs(fields[i + 1], globs))
			pages.push(toPage(fields[i], fields[i + 1]));
	return pages;
}

/** Pages that differ from HEAD and, while a merge is in progress, from the merged commit too. */
export function listStagedDocsPages(
	globs: string[],
	root: string,
	indexFile?: string,
): DocsPage[] {
	const index = { globs, root, indexFile };
	const pages = diffIndex(index);
	if (pages.length === 0 || !mergeInProgress(root)) return pages;
	const changedFromMerged = new Set(
		diffIndex(index, "MERGE_HEAD").map(({ path }) => path),
	);
	return pages.filter(({ path }) => changedFromMerged.has(path));
}
