import type { Session } from "./createSession";

export /* why: persistence runs on every broadcast, while a session is still running and
 * its current stretch is not yet folded into runningMs. Fold the in-flight stretch
 * in here so the saved total is accurate at any moment; restore stamps a fresh
 * runningSince, so daemon-down time is never counted. */
function accumulatedRunningMs(session: Session): number {
	return session.runningSince != null
		? session.runningMs + Date.now() - session.runningSince
		: session.runningMs;
}
