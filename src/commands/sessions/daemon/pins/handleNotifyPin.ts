import type { PinRule } from "../../../notify/PinDelivery";
import { sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Handler } from "../routed";
import { pinNotificationTarget } from "./pinNotificationTarget";
import type { PinReply } from "./PinReply";
import { relayPinToPeer } from "./relayPinToPeer";
import { showLocalPinCard } from "./showLocalPinCard";

export const handleNotifyPin: Handler = (client, m, d) => {
	const { sessionId, requestId, area } = d;
	const reply: PinReply = ({ app, ...route }) =>
		sendTo(client, {
			type: "notify-pin-result",
			requestId,
			...route,
			...(app && { app }),
		});
	const node = m.links.localNode();
	const notifyLocally = (rule: PinRule, reason: string) => {
		daemonLog(
			`notify-pin: session ${sessionId} ${reason}; ${area} PIN notifies locally (${rule})`,
		);
		reply({ node, rule, shown: false });
	};
	const session =
		typeof sessionId === "string" ? m.session(sessionId) : undefined;
	if (!session) return notifyLocally("local", "is not live here");
	const target = pinNotificationTarget({
		viewerNode: session.activeViewerNode,
		lastDashboard: m.trackers.dashboards.get(),
		localNode: node,
		clientFor: (name) =>
			m.clients.peerFor(name) ?? m.links.connected.client(name),
	});
	if (target.kind === "peer")
		return relayPinToPeer(m, session, target, d, reply);
	if (showLocalPinCard(m, session, d))
		return reply({ node, rule: "active-viewer", shown: true, app: true });
	notifyLocally(target.rule, target.reason);
};
