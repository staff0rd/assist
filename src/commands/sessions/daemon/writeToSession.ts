import { isSdkSession } from "./isSdkSession";
import type { Session, SessionStatus } from "./createSession";
import { claimViewer, type ViewerClaim } from "./claimViewer";
import { daemonLog } from "./daemonLog";
import { dropsInactiveViewerResponse } from "./dropsInactiveViewerResponse";
import { holdSdkMessage } from "./holdSdkMessage";
import { isTerminalResponse } from "./isTerminalResponse";
import { watchPromptSubmit } from "./watchPromptSubmit";
import { writeToSdkSession } from "./writeToSdkSession";

export function writeToSession(
	sessions: Map<string, Session>,
	id: string,
	data: string,
	onStatusChange: (session: Session, status: SessionStatus) => void,
	viewer: ViewerClaim = {},
): void {
	const s = sessions.get(id);
	if (!s || s.status === "done") return;
	if (isSdkSession(s)) {
		claimViewer(s, viewer, "input");
		return writeToSdkSession(s, data);
	}
	if (holdSdkMessage(s, data)) return claimViewer(s, viewer, "input");
	const response = isTerminalResponse(data);
	if (dropsInactiveViewerResponse(s, response, viewer)) return;
	s.pty?.write(data);
	watchPromptSubmit(s, data, onStatusChange);
	if (!response) claimViewer(s, viewer, "input");
}

export function setStarred(
	sessions: Map<string, Session>,
	id: string,
	starred: boolean,
): boolean {
	const s = sessions.get(id);
	if (!s) return false;
	s.starred = starred;
	daemonLog(`session ${id} starred ${starred ? "on" : "off"}`);
	return true;
}

export function setAutoApprove(
	sessions: Map<string, Session>,
	id: string,
	enabled: boolean,
): boolean {
	const s = sessions.get(id);
	if (!s) return false;
	s.autoApprove = enabled;
	daemonLog(`session ${id} auto-approve ${enabled ? "on" : "off"}`);
	return true;
}
