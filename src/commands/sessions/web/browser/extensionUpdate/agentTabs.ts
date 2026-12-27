import type {
	TabsAction,
	TabSummary,
	WindowOwner,
} from "../../../../extension/browserLink/types";
import type { UpdateDeps } from "./types";

const ASK_TIMEOUT_MS = 5_000;

/** Lists, opens and closes tabs in a session's window of the agent profile. */
export function agentTabs(agent: UpdateDeps["agent"], profile: string) {
	return async (
		owner: WindowOwner,
		action: TabsAction,
	): Promise<TabSummary[]> => {
		const reply = await agent.ask(
			profile,
			{ type: "request", op: "tabs", owner, ...action },
			ASK_TIMEOUT_MS,
		);
		if (!reply.ok) throw new Error(reply.error);
		return (reply.result as { tabs?: TabSummary[] }).tabs ?? [];
	};
}
