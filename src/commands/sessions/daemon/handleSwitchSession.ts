import { sessionTitle } from "../shared/sessionTitle";
import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import type { Handler } from "./routed";

function refuse(client: SessionClient, sessionId: string, error: string) {
	daemonLog(`switch-session: id=${sessionId} refused: ${error}`);
	sendTo(client, { type: "switch-result", error });
}

export const handleSwitchSession: Handler = (client, m, d) => {
	const sessionId = String(d.sessionId);
	const session = m.listSessions().find((s) => s.id === sessionId);
	if (!session)
		return refuse(
			client,
			sessionId,
			`No session ${sessionId} (see assist sessions list)`,
		);
	const dashboard = m.trackers.dashboards.get();
	if (!dashboard) return refuse(client, sessionId, "No dashboard is open");
	sendTo(dashboard, { type: "show-session", sessionId });
	daemonLog(`switch-session: id=${sessionId} shown in the last-used dashboard`);
	sendTo(client, { type: "switch-result", title: sessionTitle(session) });
};
