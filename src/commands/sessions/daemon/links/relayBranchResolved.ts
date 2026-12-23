import { sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { LinkRelayState } from "./LinkRelayState";
import { takePendingCreator } from "./takePendingCreator";

export function relayBranchResolved(
	state: LinkRelayState,
	msg: Record<string, unknown>,
): void {
	const client = takePendingCreator(state, msg.traceId);
	daemonLog(
		`link ${state.node} ws: branch resolved${client ? "" : " with no requester"} trace=${msg.traceId}`,
	);
	if (client) sendTo(client, { ...msg, node: state.node });
}
