import type { NodeBranchStart } from "../daemon/requestBranchStart";
import type { NewSessionBranch } from "./newSessionDetailsSchema";

/** What a `new-session` preview says about where a named branch starts, without the worktree's path. */
export function newSessionBranch(
	name: string,
	start: NodeBranchStart,
): NewSessionBranch {
	return {
		name,
		start: start.kind,
		ref: start.kind === "default" ? start.ref : undefined,
		node: start.node,
	};
}
