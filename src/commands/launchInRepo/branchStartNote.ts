import { requestBranchStart } from "../sessions/daemon/requestBranchStart";
import { describeBranchStart } from "./describeBranchStart";

/** Checks a named branch and says where its session will start; undefined when no branch was named. */
export async function branchStartNote(
	cwd: string,
	branch: string | undefined,
): Promise<string | undefined> {
	if (branch === undefined) return undefined;
	if (!branch.trim()) throw new Error("--branch needs a branch name");
	return describeBranchStart(branch, await requestBranchStart(cwd, branch));
}
