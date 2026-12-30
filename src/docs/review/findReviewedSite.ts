import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { DocsSite } from "../starlight/DocsSite";
import { findRepoRoot } from "./findRepoRoot";

/** Where the site's pages are, or why they cannot be reviewed. */
export function findReviewedSite(
	astroRoot: string,
	pages: string,
): DocsSite | string {
	const pagesDir = resolve(astroRoot, pages);
	if (!existsSync(pagesDir)) return `there is no pages folder ${pagesDir}`;
	const repoRoot = findRepoRoot(astroRoot);
	return repoRoot ? { repoRoot, pagesDir } : "the site is not in a git repo";
}
