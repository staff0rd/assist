import { sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Handler } from "../routed";
import { pinNotificationTarget } from "./pinNotificationTarget";
import { relayPinToPeer } from "./relayPinToPeer";
import { showLocalPinCard } from "./showLocalPinCard";

export const handleNotifyPin: Handler = (client, m, d) => {
	const { sessionId, requestId, area } = d;
	const reply = (node?: string, app?: boolean) =>
		sendTo(client, {
			type: "notify-pin-result",
			requestId,
			node,
			...(app && { app }),
		});
	const session =
		typeof sessionId === "string" ? m.session(sessionId) : undefined;
	const localNode = m.links.localNode();
	const target = pinNotificationTarget(
		session?.activeViewerNode,
		localNode,
		(node) => m.clients.peerFor(node),
	);
	if (target.kind === "peer" && session)
		return relayPinToPeer(m, session, target, d, reply);
	if (session && showLocalPinCard(m, session, d)) return reply(localNode, true);
	const reason = target.kind === "local" ? target.reason : "is not live here";
	daemonLog(
		`notify-pin: session ${sessionId} ${reason}; ${area} PIN notifies locally`,
	);
	reply();
};
