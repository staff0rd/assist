import type { requestBranchStart } from "../sessions/daemon/requestBranchStart";

type Start = Awaited<ReturnType<typeof requestBranchStart>>;

export function describeBranchStart(branch: string, start: Start): string {
	const node = start.node ? ` on ${start.node}` : "";
	if (start.kind === "held")
		return `Starts on branch \`${branch}\` in the existing worktree \`${start.path}\`${node}, which another session may be using.`;
	if (start.kind === "default")
		return `Starts in a new worktree${node} off \`${start.ref}\`: \`${branch}\` is the default branch, so the worktree gets its own branch.`;
	return `Starts in a new worktree${node} with branch \`${branch}\` checked out.`;
}
