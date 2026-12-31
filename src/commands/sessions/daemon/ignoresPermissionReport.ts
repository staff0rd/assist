import type { Session, SessionStatus } from "./createSession";
import { daemonLog } from "./daemonLog";
import { isSdkSession } from "./isSdkSession";

/* why: an SDK session can't show a permission prompt to answer; its harness
 * reviews the request inside a turn that is still open and must stay stoppable. */
export function ignoresPermissionReport(
	session: Session,
	status: SessionStatus,
	source: string | undefined,
): boolean {
	if (status !== "waiting" || source !== "permission") return false;
	if (!isSdkSession(session)) return false;
	daemonLog(
		`set-status ignored: session ${session.id} ${session.status} -> ${status} source=${source} (sdk query owns status)`,
	);
	return true;
}
