import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { dropQueuedYoloMessages } from "./dropQueuedYoloMessages";
import { runsYolo } from "./runsYolo";
import type { RestartYoloOff } from "./types";

/** Switch yolo off in a session the user just restarted. */
export function yoloOffAfterRestart(
	session: Session,
	notify: () => void,
	resumePrompt?: string,
): void {
	const alreadyFailed = !session.pendingRestart && session.error !== undefined;
	if (alreadyFailed || !runsYolo(session)) return;
	const previous = session.yolo;
	// why: false, not cleared, since unset means on for autopilot and follows `sessions.yolo` elsewhere
	session.yolo = false;
	dropQueuedYoloMessages(session);
	daemonLog(`session ${session.id} yolo off: restarted by the user`);
	restoreYoloIfRestartFails(session, notify, { previous, resumePrompt });
}

/** Put yolo back if the process a pending restart is about to start fails to start. */
export function restoreYoloIfRestartFails(
	session: Session,
	notify: () => void,
	yoloOff: RestartYoloOff,
): void {
	const respawn = session.pendingRestart;
	if (!respawn) return;
	const respawnOrRestore = () => {
		respawn();
		if (session.error === undefined || session.yolo !== false) return;
		session.yolo = yoloOff.previous;
		daemonLog(`session ${session.id} yolo restored: the restart failed`);
		notify();
	};
	session.pendingRestart = Object.assign(respawnOrRestore, { yoloOff });
}
