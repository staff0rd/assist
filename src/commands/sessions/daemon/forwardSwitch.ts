import { randomUUID } from "node:crypto";
import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { linkUnavailableReason } from "./links/linkUnavailableReason";
import { sessionIdSeenFrom } from "./links/sessionIdSeenFrom";
import type { SessionManager } from "./SessionManager";

/** Asks the linked node whose dashboard was used last to show the session; returns why it cannot. */
export function forwardSwitch(
	client: SessionClient,
	m: SessionManager,
	node: string,
	sessionId: string,
): string | undefined {
	const where = `The dashboard you used last is on ${node}`;
	const peer = m.links.connected.client(node);
	if (!peer)
		return `${where}, but ${linkUnavailableReason(m.links, node) ?? "it is not connected"}`;
	if (!m.trackers.dashboards.canSwitch(node))
		return `${where}, whose assist is too old to switch it; update assist on ${node}`;
	const requestId = randomUUID();
	const seenId = sessionIdSeenFrom(node, m.links.localNode(), sessionId);
	m.trackers.switches.add(requestId, node, client);
	daemonLog(
		`switch-session: id=${sessionId} forwarded to ${node} as ${seenId} (${requestId})`,
	);
	sendTo(peer, { type: "switch-dashboard", requestId, sessionId: seenId });
	return undefined;
}
