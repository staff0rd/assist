import { daemonLog } from "../daemonLog";
import type { Msg } from "../routed";
import type { SessionManager } from "../SessionManager";
import type { Session } from "../types";
import { approveSessionPin } from "./approveSessionPin";
import { pinCardContent } from "./pinCardContent";
import { sendPinCard } from "./sendPinCard";

export function showLocalPinCard(
	m: SessionManager,
	session: Session,
	d: Msg,
): boolean {
	const { activeViewer, activeViewerApp } = session;
	const client =
		activeViewerApp && activeViewer
			? m.links.pins.viewerClient(activeViewer)
			: undefined;
	const content = pinCardContent(session.id, d);
	if (!client || !content) return false;
	const { area } = content;
	sendPinCard(client, m.links.pins.cards, content, (pin) =>
		approveSessionPin(m, session.id, area, pin),
	);
	daemonLog(
		`notify-pin: session ${session.id} ${area} PIN shown in the iOS app viewing it (active-viewer)`,
	);
	return true;
}
