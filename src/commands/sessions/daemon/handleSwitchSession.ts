import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { forwardSwitch } from "./forwardSwitch";
import { linkUnavailableReason } from "./links/linkUnavailableReason";
import { localSessionId } from "./links/localSessionId";
import { splitNodeSessionId } from "./links/splitNodeSessionId";
import type { Handler } from "./routed";
import type { SessionManager } from "./SessionManager";
import { showInLocalDashboard } from "./showInLocalDashboard";

function unknownSession(m: SessionManager, sessionId: string): string {
	const split = splitNodeSessionId(sessionId);
	const reason = split && linkUnavailableReason(m.links, split.node);
	return `No session ${sessionId} ${reason ? `here: ${reason}` : "(see assist sessions list)"}`;
}

export const handleSwitchSession: Handler = (client, m, d) => {
	const sessionId = localSessionId(String(d.sessionId), m.links.localNode());
	const refuse = (error: string) => {
		daemonLog(`switch-session: id=${sessionId} refused: ${error}`);
		sendTo(client, { type: "switch-result", error });
	};
	const last = m.trackers.dashboards.get();
	const known = m.listSessions().some((s) => s.id === sessionId);
	if (known && typeof last === "string") {
		const refusal = forwardSwitch(client, m, last, sessionId);
		if (refusal) refuse(refusal);
		return;
	}
	const outcome = showInLocalDashboard(m, sessionId, () =>
		unknownSession(m, sessionId),
	);
	if ("error" in outcome) return refuse(outcome.error);
	sendTo(client, { type: "switch-result", ...outcome });
};
