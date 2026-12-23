import { sessionTitle } from "../shared/sessionTitle";
import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import type { ConnectionTrackers } from "./ConnectionTrackers";
import type { SessionInfo } from "./createSession";
import type { SwitchOutcome } from "./PendingSwitches";

export type SwitchHost = {
	listSessions: () => SessionInfo[];
	trackers: ConnectionTrackers;
	links: { localNode: () => string };
};

export function showInLocalDashboard(
	m: SwitchHost,
	sessionId: string,
	unknownSession: () => string,
): SwitchOutcome {
	const session = m.listSessions().find((s) => s.id === sessionId);
	if (!session) return { error: unknownSession() };
	const dashboard = m.trackers.dashboards.local();
	if (!dashboard) return { error: "No dashboard is open" };
	sendTo(dashboard, { type: "show-session", sessionId });
	daemonLog(`switch-session: id=${sessionId} shown in the last-used dashboard`);
	return { title: sessionTitle(session) };
}
