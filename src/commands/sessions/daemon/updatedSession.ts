import type { Session } from "./createSession";
import type { PersistedSession } from "./loadPersistedSessions";
import { daemonLog } from "./daemonLog";
import { restoreBase } from "./restoreBase";

/** A restored `assist update` session. Its final step restarts the daemon
 * (restartDaemonAfterUpdate), so reaching restore means the update already
 * succeeded — surface it as a cleanly completed card with no pty and no
 * "not restored" warning, rather than the retryable done stub the client
 * renders as "not restored" / "Starting session…" (#420). */
export function updatedSession(
	id: string,
	persisted: PersistedSession,
): Session {
	daemonLog(
		`restoring update session ${id} ("${persisted.name}") as done with ${persisted.output?.length ?? 0} chars of saved output`,
	);
	return {
		...restoreBase(id, persisted),
		scrollback: persisted.output ?? "",
		status: "done",
		startedAt: persisted.startedAt,
		runningMs: persisted.runningMs ?? 0,
		runningSince: null,
		waitingSince: null,
		pty: null,
	};
}
