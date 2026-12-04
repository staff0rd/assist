import { daemonLog } from "../daemonLog";
import { splitNodeSessionId } from "../links/splitNodeSessionId";
import type { Handler } from "../routed";
import { startWrapUp } from "./startWrapUp";

function requestedIds(d: Record<string, unknown>): string[] {
	if (Array.isArray(d.sessionIds))
		return d.sessionIds.filter((id): id is string => typeof id === "string");
	return typeof d.sessionId === "string" ? [d.sessionId] : [];
}

/* why: a group can span nodes, so each id is routed on its own; a linked
 * peer receives single-session requests and handles them locally. */
export const handleWrapUp: Handler = (client, m, d) => {
	const note = typeof d.note === "string" ? d.note : "";
	const ids = requestedIds(d);
	daemonLog(
		`wrap-up received: ${ids.length} session(s) note=${JSON.stringify(note)}`,
	);
	let changed = false;
	for (const sessionId of ids) {
		const single = { type: "wrap-up", sessionId, note };
		if (m.links.route(client, single)) {
			daemonLog(`wrap-up routed session ${sessionId} to its node`);
			continue;
		}
		const local = splitNodeSessionId(sessionId)?.id ?? sessionId;
		changed = startWrapUp(m, local, note) || changed;
	}
	if (changed) m.update(() => true);
};
