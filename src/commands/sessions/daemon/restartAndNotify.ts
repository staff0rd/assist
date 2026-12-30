import { markRestartedRoot } from "./autopilot/markRestartedRoot";
import type { SessionClient } from "./broadcast";
import {
	type RestartResult,
	restartManagedSession,
} from "./restartManagedSession";
import type { OnStatusChange, Session } from "./types";
import { yoloOffAfterRestart } from "./yoloOffAfterRestart";

export function restartAndNotify(
	sessions: Map<string, Session>,
	id: string,
	clients: Set<SessionClient>,
	onStatusChange: OnStatusChange,
	notify: () => void,
	fresh = false,
	keepYolo = false,
): RestartResult {
	const result = restartManagedSession(
		sessions,
		id,
		clients,
		onStatusChange,
		fresh,
		notify,
	);
	const session = sessions.get(id);
	if (result.ok && session) {
		markRestartedRoot(session);
		if (!keepYolo) yoloOffAfterRestart(session, notify);
		notify();
	}
	return result;
}
