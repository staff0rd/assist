import { type SessionClient, sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Msg } from "../routed";
import type { SessionManager } from "../SessionManager";
import type { Session } from "../types";

const DELIVERY_TIMEOUT_MS = 5_000;

type PeerTarget = { node: string; peer: SessionClient };

export function relayPinToPeer(
	m: SessionManager,
	session: Session,
	{ node, peer }: PeerTarget,
	d: Msg,
	reply: (node?: string, app?: boolean) => void,
): void {
	const { requestId, area, pin, title, message, label, phase } = d;
	const sessionId = session.id;
	daemonLog(
		`notify-pin: session ${sessionId} relaying ${area} PIN notification to ${node}`,
	);
	m.links.pins.awaitDelivery(
		String(requestId),
		DELIVERY_TIMEOUT_MS,
		({ delivered, app }) => {
			const where = app ? `in the iOS app on ${node}` : `on ${node}`;
			daemonLog(
				`notify-pin: session ${sessionId} ${area} PIN ${delivered ? `shown ${where}` : `not shown on ${node}; notifying locally`}`,
			);
			if (delivered && app)
				m.links.pins.holdRelayedCard(String(requestId), {
					sessionId,
					area: String(area),
					pin: String(pin),
					peer,
				});
			reply(delivered ? node : undefined, delivered && app);
		},
	);
	sendTo(peer, {
		type: "notify-pin",
		requestId,
		sessionId,
		area,
		pin,
		title,
		message,
		label,
		phase,
		viewerId: session.activeViewer,
		viewerApp: session.activeViewerApp,
	});
}
