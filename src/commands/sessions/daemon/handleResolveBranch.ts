import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { resolvePinnedCwd } from "./links/resolvePinnedCwd";
import { replyCreated } from "./replyCreated";
import type { Handler } from "./routed";
import { resolveBranchStart } from "./worktree/resolveBranchStart";

/** Reports where a create naming `branch` would start, on the node that would run it. */
export const handleResolveBranch: Handler = (client, m, d) => {
	if (m.links.route(client, d)) return;
	const refuse = (error: string) => replyCreated(client, d, false, { error });
	const pinError = resolvePinnedCwd(d);
	if (pinError) return refuse(pinError);
	const { cwd, branch, traceId } = d;
	if (typeof cwd !== "string" || typeof branch !== "string" || !branch)
		return refuse("A branch needs a repo and a branch name");
	resolveBranchStart(cwd, branch, { fetch: true }).then(
		(start) => {
			daemonLog(`resolve-branch: ${branch} in ${cwd} -> ${start.kind}`);
			sendTo(client, { type: "branch-resolved", start, traceId });
		},
		(error: unknown) => {
			const reason = error instanceof Error ? error.message : String(error);
			daemonLog(`resolve-branch: refused, ${reason}`);
			refuse(reason);
		},
	);
};
