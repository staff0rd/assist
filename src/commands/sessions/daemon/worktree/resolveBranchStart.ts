import { existsSync } from "node:fs";
import { findRepoRoot } from "../../../../shared/findRepoRoot";
import type { BranchStart } from "./BranchStart";
import { branchRef } from "./branchRef";
import { gitOrNull, gitResult } from "./git";
import { mainWorktree } from "./listWorktreePaths";
import { remoteDefaultBranch } from "./remoteDefaultBranch";
import { worktreeConfigFor } from "./worktreeConfigFor";
import { worktreeStartPoint } from "./worktreeStartPoint";
import { worktreeWithBranch } from "./worktreeWithBranch";

const FETCH_TIMEOUT_MS = 60_000;

/** Decides where a session on `branch` starts, throwing the reason when it can't. */
export async function resolveBranchStart(
	cwd: string,
	branch: string,
	{ fetch = false }: { fetch?: boolean } = {},
): Promise<BranchStart> {
	const repoRoot = findRepoRoot(cwd) ?? cwd;
	const clone = mainWorktree(repoRoot) ?? repoRoot;
	const { enabled, trunk } = worktreeConfigFor(repoRoot);
	const fetched = fetch
		? await gitResult(clone, ["fetch", "--quiet"], FETCH_TIMEOUT_MS)
		: undefined;

	if (enabled && branch === (await remoteDefaultBranch(clone)))
		return {
			kind: "default",
			ref: (await worktreeStartPoint(clone, trunk)).ref,
		};
	const holder = await holdingWorktree(clone, branch);
	if (holder) return { kind: "held", path: holder };
	if (!(await branchRef(clone, branch))) {
		const stale =
			fetched?.ok === false ? `; fetching origin failed: ${fetched.error}` : "";
		throw new Error(
			`Unknown branch "${branch}": ${clone} has no such branch, locally or on origin${stale}`,
		);
	}
	if (!enabled)
		throw new Error(
			`Branch "${branch}" is not checked out and worktree.enabled is off for ${clone}, so the session would start on whatever branch the clone has. Check the branch out there first, or turn worktrees on`,
		);
	return { kind: "new" };
}

async function holdingWorktree(
	clone: string,
	branch: string,
): Promise<string | null> {
	const listing = await gitOrNull(clone, ["worktree", "list", "--porcelain"]);
	const holder = listing ? worktreeWithBranch(listing, branch) : null;
	if (holder && !existsSync(holder))
		throw new Error(
			`Branch "${branch}" is checked out in ${holder}, which no longer exists. Run \`git worktree prune\` in ${clone}, then try again`,
		);
	return holder;
}
