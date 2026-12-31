import {
	copyFileSync,
	existsSync,
	mkdtempSync,
	rmSync,
	utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { DocsPage } from "./docsApprovalSchema";
import { listStagedDocsPages } from "./listStagedDocsPages";
import { matchesDocsGlobs } from "./matchesDocsGlobs";
import { runGit } from "./runGit";

const OLDER_THAN_ANY_FILE = 1;

function copyIndexWithStaleStats(root: string, copy: string): void {
	const path = runGit(["rev-parse", "--git-path", "index"], { cwd: root });
	const index = resolve(root, path.replace(/\r?\n$/, ""));
	if (!existsSync(index)) return;
	copyFileSync(index, copy);
	utimesSync(copy, OLDER_THAN_ANY_FILE, OLDER_THAN_ANY_FILE);
}

export function listChangedDocsPages(
	globs: string[],
	root: string,
): DocsPage[] {
	const dir = mkdtempSync(join(tmpdir(), "assist-docs-index-"));
	const indexFile = join(dir, "index");
	try {
		copyIndexWithStaleStats(root, indexFile);
		const known = runGit(
			["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
			{ cwd: root },
		).split("\0");
		const paths = known.filter((p) => p && matchesDocsGlobs(p, globs));
		runGit(
			[
				"-c",
				"core.fsmonitor=false",
				"update-index",
				"--add",
				"--remove",
				"--ignore-skip-worktree-entries",
				"-z",
				"--stdin",
			],
			{ cwd: root, indexFile, input: paths.map((p) => `${p}\0`).join("") },
		);
		return listStagedDocsPages(globs, root, indexFile);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}
