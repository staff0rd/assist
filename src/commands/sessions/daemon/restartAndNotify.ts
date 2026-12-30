import { markRestartedRoot } from "./autopilot/markRestartedRoot";
import type { SessionClient } from "./broadcast";
import {
	type RestartResult,
	restartManagedSession,
} from "./restartManagedSession";
import { restartedReviewPrompt } from "./restartedReviewPrompt";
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
	const session = sessions.get(id);
	const resumePrompt =
		session && !fresh && !keepYolo ? restartedReviewPrompt(session) : undefined;
	const result = restartManagedSession(
		sessions,
		id,
		clients,
		onStatusChange,
		fresh,
		notify,
		resumePrompt,
	);
	if (result.ok && session) {
		markRestartedRoot(session);
		if (!keepYolo) yoloOffAfterRestart(session, notify);
		notify();
	}
	return result;
}
