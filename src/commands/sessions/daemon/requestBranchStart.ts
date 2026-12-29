import { readDaemonMessage } from "./readDaemonMessage";
import { withDaemonConnection } from "./withDaemonConnection";
import type { BranchStart } from "./worktree/BranchStart";

const TIMEOUT_MS = 100_000;
const TYPE = "resolve-branch";

/** `node` names the linked node a pinned repo's session starts on. */
export type NodeBranchStart = BranchStart & { node?: string };

type Reply = { start: NodeBranchStart } | { error: string };

function parseReply(data: Record<string, unknown>): Reply | undefined {
	if (data.type === "branch-resolved")
		return {
			start: {
				...(data.start as BranchStart),
				...(typeof data.node === "string" && { node: data.node }),
			},
		};
	if (data.type === "error" && data.requestType === TYPE)
		return { error: String(data.message) };
	return undefined;
}

/** `node` names the node to ask; without it the repo's own pin decides. `cwd` is then a path on that node. */
export function requestBranchStart(
	cwd: string,
	branch: string,
	node?: string,
): Promise<NodeBranchStart> {
	return withDaemonConnection(async (socket, lines) => {
		const reply = readDaemonMessage<Reply>(
			lines,
			TIMEOUT_MS,
			{
				error:
					"The sessions daemon did not say where the branch would start. If it was started before --branch was added, restart it",
			},
			parseReply,
		);
		socket.write(`${JSON.stringify({ type: TYPE, cwd, branch, node })}\n`);
		const result = await reply;
		if ("error" in result) throw new Error(result.error);
		return result.start;
	});
}
