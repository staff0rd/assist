import { markRestartedRoot } from "./autopilot/markRestartedRoot";
import type { SessionClient } from "./broadcast";
import {
	type RestartResult,
	restartManagedSession,
} from "./restartManagedSession";
import { restartedReviewPrompt } from "./restartedReviewPrompt";
import type { OnStatusChange, Session } from "./types";
import {
	restoreYoloIfRestartFails,
	yoloOffAfterRestart,
} from "./yoloOffAfterRestart";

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
	// why: a restart that replaces one still waiting for the old process to exit must not lose what that one owes the new process
	const replaced =
		session?.yolo === false ? session.pendingRestart?.yoloOff : undefined;
	const resumePrompt =
		session && !keepYolo && !replaced
			? restartedReviewPrompt(session)
			: replaced?.resumePrompt;
	const result = restartManagedSession(
		sessions,
		id,
		clients,
		onStatusChange,
		fresh,
		notify,
		fresh ? undefined : resumePrompt,
	);
	if (result.ok && session) {
		markRestartedRoot(session);
		if (replaced) restoreYoloIfRestartFails(session, notify, replaced);
		else if (!keepYolo) yoloOffAfterRestart(session, notify, resumePrompt);
		notify();
	}
	return result;
}
