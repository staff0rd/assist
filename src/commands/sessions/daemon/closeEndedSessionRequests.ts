import { closeSessionPreviews } from "./closeSessionPreviews";
import { killedByDaemonRestart } from "./SessionInterruption";
import type { Session } from "./types";

/** Closes an ended session's browser requests, which would otherwise wait in Firefox with nobody to act on the answer. */
export function closeEndedSessionRequests(session: Session): boolean {
	const ended = session.status === "done" || session.status === "error";
	// why: after a daemon restart the session comes back and its requests are taken up again
	if (!ended || killedByDaemonRestart(session.interrupted)) return false;
	return closeSessionPreviews(
		session,
		"the session ended",
		({ kind }) => kind === "browser-request",
	);
}
