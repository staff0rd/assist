import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { DocsSite } from "./DocsSite";
import { repoPath } from "./repoPath";

export type ChangedSource = { id: string; version: string };

function versionOf(path: string): string {
	return createHash("sha1")
		.update(readFileSync(path))
		.digest("hex")
		.slice(0, 12);
}

/** `idOf` names the page rendered from a repo-relative path, or nothing when
 * the site has no such page. */
export function changedDocsPages(
	{ repoRoot, pagesDir }: DocsSite,
	idOf: (path: string) => string | undefined = (path) =>
		path.slice(repoPath(repoRoot, pagesDir).length + 1).replace(/\.mdx?$/, ""),
): ChangedSource[] {
	const git = (args: string[]): string[] => {
		try {
			return execFileSync(
				"git",
				[...args, "-z", "--", repoPath(repoRoot, pagesDir) || "."],
				{
					cwd: repoRoot,
					encoding: "utf8",
					stdio: ["ignore", "pipe", "ignore"],
				},
			)
				.split("\0")
				.filter(Boolean);
		} catch {
			return [];
		}
	};
	const sources = new Map<string, string>();
	for (const path of [
		...git(["diff", "--name-only", "HEAD"]),
		...git(["ls-files", "--others", "--exclude-standard"]),
	]) {
		const file = join(repoRoot, path);
		if (!/\.mdx?$/.test(path) || !existsSync(file)) continue;
		const id = idOf(path);
		if (id) sources.set(id, versionOf(file));
	}
	return [...sources].map(([id, version]) => ({ id, version }));
}
