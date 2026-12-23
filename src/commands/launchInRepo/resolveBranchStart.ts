import {
	type NodeBranchStart,
	requestBranchStart,
} from "../sessions/daemon/requestBranchStart";

/** Checks a named branch and resolves where its session will start; undefined when no branch was named. */
export async function resolveBranchStart(
	cwd: string,
	branch: string | undefined,
): Promise<NodeBranchStart | undefined> {
	if (branch === undefined) return undefined;
	if (!branch.trim()) throw new Error("--branch needs a branch name");
	return requestBranchStart(cwd, branch);
}
