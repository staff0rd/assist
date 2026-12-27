import { readFileSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

type GitLink = { gitDir: string; commonDir: string | null };

/** Follow the `.git` file at `root`, as left by a linked worktree or submodule. */
export function readGitLink(root: string): GitLink | null {
	const target = readTrimmed(join(root, ".git"));
	if (!target?.startsWith("gitdir:")) return null;
	const gitDir = absolute(target.slice("gitdir:".length).trim(), root);
	return { gitDir, commonDir: resolveCommonDir(gitDir) };
}

function resolveCommonDir(gitDir: string): string | null {
	const recorded = readTrimmed(join(gitDir, "commondir"));
	if (recorded) return absolute(recorded, gitDir);
	return linkedGitDirParent(gitDir);
}

function linkedGitDirParent(gitDir: string): string | null {
	const match = /^(.*)[/\\]worktrees[/\\][^/\\]+[/\\]?$/.exec(gitDir);
	return match ? match[1] : null;
}

function readTrimmed(path: string): string | null {
	try {
		const content = readFileSync(path, "utf8").trim();
		return content === "" ? null : content;
	} catch {
		return null;
	}
}

function absolute(target: string, from: string): string {
	return isAbsolute(target) ? target : resolve(from, target);
}
