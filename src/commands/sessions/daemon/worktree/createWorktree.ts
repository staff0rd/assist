import { existsSync } from "node:fs";
import { basename, dirname } from "node:path";
import { expandTilde } from "../../../../shared/expandTilde";
import { listLocalBranches, listWorktreePaths } from "./listWorktreePaths";
import { nextWorktreePath } from "./nextWorktreePath";
import { addWorktree, type WorktreeStrategy } from "./addWorktree";

type CreatedWorktree = { path: string; ready: Promise<void> };

export function createWorktree(
	clone: string,
	strategy: WorktreeStrategy & { root: string | undefined },
	boundTreeRoots: Set<string>,
	preferredPath?: string,
): CreatedWorktree {
	const base = strategy.root ? expandTilde(strategy.root) : dirname(clone);
	const registered = new Set(listWorktreePaths(clone));
	const branches = new Set(listLocalBranches(clone));
	// why: reaping a tree deletes the branch named after its folder, so a tree must not share its checked-out branch's name
	if (strategy.branch) branches.add(strategy.branch);
	const isTaken = (candidate: string) =>
		registered.has(candidate) ||
		existsSync(candidate) ||
		boundTreeRoots.has(candidate) ||
		branches.has(basename(candidate));
	const path =
		preferredPath && !isTaken(preferredPath)
			? preferredPath
			: nextWorktreePath(clone, base, isTaken);
	const ready = addWorktree(clone, path, strategy);
	ready.catch(() => {});
	return { path, ready };
}
