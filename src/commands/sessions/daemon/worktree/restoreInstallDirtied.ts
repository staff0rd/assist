import { daemonLog } from "../daemonLog";
import { dirtyTreePaths } from "./dirtyTreePaths";
import { gitSyncResult } from "./git";

export function restoreInstallDirtied(
	worktreePath: string,
	where: string,
	before: string[],
): void {
	const after = dirtyTreePaths(worktreePath);
	if (!after) return;
	const untouched = new Set(before);
	const dirtied = after
		.filter(({ path, tracked }) => tracked && !untouched.has(path))
		.map(({ path }) => path);
	if (dirtied.length === 0) return;
	const restore = gitSyncResult(worktreePath, [
		"--literal-pathspecs",
		"checkout",
		"--",
		...dirtied,
	]);
	if (!restore.ok) {
		daemonLog(
			`worktree ${worktreePath} install${where} could not restore ${dirtied.join(", ")}: ${restore.error}`,
		);
		return;
	}
	for (const path of dirtied)
		daemonLog(
			`worktree ${worktreePath} install${where} restored ${path} to its committed content`,
		);
}
