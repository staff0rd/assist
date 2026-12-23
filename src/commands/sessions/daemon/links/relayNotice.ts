import { resolveNodeName } from "../../shared/resolveNodeName";
import { daemonLog } from "../daemonLog";
import { broadcastToViewers, type LinkRelayState } from "./LinkRelayState";
import { localSessionId } from "./localSessionId";
import { toNodeSessionId } from "./splitNodeSessionId";

type Msg = Record<string, unknown>;

export function relayNotice(
	state: LinkRelayState,
	msg: Msg,
	localNode: string = resolveNodeName(),
): void {
	const transfer = msg.transfer as Msg | undefined;
	if (transfer)
		daemonLog(
			`link ${state.node} ws: transfer notice ${String(transfer.sourceId)} -> ${String(transfer.sessionId)} on ${String(transfer.node)}`,
		);
	broadcastToViewers(
		state,
		typeof transfer?.sourceId === "string"
			? {
					...msg,
					transfer: {
						...transfer,
						sourceId: toNodeSessionId(state.node, transfer.sourceId),
						sessionId:
							typeof transfer.sessionId === "string"
								? localSessionId(transfer.sessionId, localNode)
								: transfer.sessionId,
					},
				}
			: msg,
	);
}
