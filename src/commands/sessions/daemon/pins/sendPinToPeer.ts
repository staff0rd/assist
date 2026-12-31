import { type SessionClient, sendTo } from "../broadcast";
import type { Msg } from "../routed";
import type { SessionManager } from "../SessionManager";
import type { Session } from "../types";

export function sendPinToPeer(
	m: SessionManager,
	session: Session,
	peer: SessionClient,
	{ requestId, area, pin, title, message, label, phase }: Msg,
): void {
	sendTo(peer, {
		// why: over a link this node opened, notify-pin would read as a request from the far node's own CLI
		type: m.clients.isPeer(peer) ? "notify-pin" : "show-pin",
		requestId,
		sessionId: session.id,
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
