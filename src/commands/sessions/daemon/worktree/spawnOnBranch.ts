import { daemonLog } from "../daemonLog";
import type { SpawnResult } from "../replyCreated";
import { resolveBranchStart } from "./resolveBranchStart";
import type { CreateSpawnRequest } from "./spawnInTree";

/** Starts a session on a branch: in the worktree already holding it, or in a new one with it checked out. */
export async function spawnOnBranch(
	spawn: (request: CreateSpawnRequest) => string,
	request: CreateSpawnRequest,
	branch: string,
): Promise<SpawnResult> {
	const { cwd } = request;
	if (!cwd) return { error: `Branch "${branch}" was named without a repo` };
	try {
		const start = await resolveBranchStart(cwd, branch);
		daemonLog(`create: branch ${branch} in ${cwd} -> ${start.kind}`);
		if (start.kind === "default") return spawn(request);
		if (start.kind === "held")
			return spawn({ ...request, cwd: start.path, inPlace: true });
		return spawn({ ...request, branch });
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		daemonLog(`create: refused, ${reason}`);
		return { error: reason };
	}
}
