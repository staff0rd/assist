import type { PinRule } from "../../../notify/PinDelivery";
import type { SessionClient } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Msg } from "../routed";
import type { SessionManager } from "../SessionManager";
import type { Session } from "../types";
import type { PinReply } from "./PinReply";
import { sendPinToPeer } from "./sendPinToPeer";

const DELIVERY_TIMEOUT_MS = 5_000;

type PeerTarget = { node: string; peer: SessionClient; rule: PinRule };

export function relayPinToPeer(
	m: SessionManager,
	session: Session,
	{ node, peer, rule }: PeerTarget,
	d: Msg,
	reply: PinReply,
): void {
	const { requestId, area, pin } = d;
	const sessionId = session.id;
	daemonLog(
		`notify-pin: session ${sessionId} relaying ${area} PIN notification to ${node} (${rule})`,
	);
	m.links.pins.awaitDelivery(
		String(requestId),
		DELIVERY_TIMEOUT_MS,
		({ delivered, app }) => {
			const where = app ? `in the iOS app on ${node}` : `on ${node}`;
			daemonLog(
				`notify-pin: session ${sessionId} ${area} PIN ${delivered ? `shown ${where}` : `not shown on ${node}; notifying locally (local)`}`,
			);
			if (delivered && app)
				m.links.pins.holdRelayedCard(String(requestId), {
					sessionId,
					area: String(area),
					pin: String(pin),
					peer,
				});
			reply(
				delivered
					? { node, rule, shown: true, app }
					: { node: m.links.localNode(), rule: "local", shown: false },
			);
		},
	);
	sendPinToPeer(m, session, peer, d);
}
