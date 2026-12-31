import type { Session, SessionStatus } from "./createSession";
import { daemonLog } from "./daemonLog";

export function refusesSetStatus(
	session: Session,
	status: SessionStatus,
): boolean {
	if (session.status === "stopped") {
		daemonLog(
			`set-status for stopped session id=${session.id} status=${status} (held pending durable close; ignoring)`,
		);
		return true;
	}
	if (session.status === "parked") {
		daemonLog(
			`set-status for parked session id=${session.id} status=${status} (its process has exited; it wakes when its phases end; ignoring)`,
		);
		return true;
	}
	return false;
}
