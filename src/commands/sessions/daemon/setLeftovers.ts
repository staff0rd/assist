import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function setLeftovers(
	sessions: Map<string, Session>,
	id: string,
	leftovers: string[],
): boolean {
	const s = sessions.get(id);
	if (!s) return false;
	s.leftovers = leftovers.length > 0 ? leftovers : undefined;
	s.pendingWrapUp = undefined;
	daemonLog(`session ${id} wrap-up leftovers: ${leftovers.length}`);
	return true;
}
