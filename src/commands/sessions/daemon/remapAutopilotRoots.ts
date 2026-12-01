import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

/** Point each restored session's autopilot root id at that root's restored id. */
export function remapAutopilotRoots(
	sessions: Map<string, Session>,
	restoredIds: Map<string, string>,
): void {
	for (const session of sessions.values()) {
		const persistedRootId = session.autopilot;
		if (persistedRootId == null) continue;
		const restoredRootId = restoredIds.get(persistedRootId);
		if (restoredRootId == null || restoredRootId === persistedRootId) continue;
		session.autopilot = restoredRootId;
		daemonLog(
			`session ${session.id} relinked to autopilot run ${persistedRootId} -> ${restoredRootId}`,
		);
	}
}
