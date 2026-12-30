import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { dropQueuedYoloMessages } from "./dropQueuedYoloMessages";
import { runsYolo } from "./runsYolo";

/** Switch yolo off in a session the user just restarted, putting it back if the new process fails to start. */
export function yoloOffAfterRestart(
	session: Session,
	notify: () => void,
): void {
	const respawn = session.pendingRestart;
	const alreadyFailed = !respawn && session.error !== undefined;
	if (alreadyFailed || !runsYolo(session)) return;
	const previous = session.yolo;
	// why: false, not cleared, since unset means on for autopilot and follows `sessions.yolo` elsewhere
	session.yolo = false;
	dropQueuedYoloMessages(session);
	daemonLog(`session ${session.id} yolo off: restarted by the user`);
	if (!respawn) return;
	session.pendingRestart = () => {
		respawn();
		if (session.error === undefined || session.yolo !== false) return;
		session.yolo = previous;
		daemonLog(`session ${session.id} yolo restored: the restart failed`);
		notify();
	};
}
