import { clearPause, requestPause } from "../../backlog/consumePause";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function setAutoAdvance(
	sessions: Map<string, Session>,
	id: string,
	enabled: boolean,
): boolean {
	const s = sessions.get(id);
	if (!s) return false;
	s.autoAdvance = enabled;
	const itemId = s.activity?.itemId;
	if (itemId != null) {
		if (enabled) clearPause(itemId);
		else requestPause(itemId);
	}
	daemonLog(`session ${id} autoadvance ${enabled ? "on" : "off"}`);
	return true;
}
