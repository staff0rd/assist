import { getCachedOrigin } from "../../../backlog/getCachedOrigin";
import { daemonLog } from "../daemonLog";
import { branchRef } from "./branchRef";
import { git } from "./git";
import { recordWorktree } from "./readWorktreeRegistry";

export async function checkOutBranch(
	clone: string,
	path: string,
	branch: string,
): Promise<void> {
	const found = await branchRef(clone, branch);
	if (!found) throw new Error(`branch ${branch} no longer exists`);
	await git(clone, [
		"worktree",
		"add",
		...(found.local
			? [path, branch]
			: ["--track", "-b", branch, path, found.ref]),
	]);
	recordWorktree(path, clone, getCachedOrigin(clone));
	daemonLog(
		`worktree allocated ${path} (existing branch ${branch} from ${found.ref}) for clone ${clone}`,
	);
}
