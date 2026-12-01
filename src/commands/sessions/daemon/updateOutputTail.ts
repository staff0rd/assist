import type { Session } from "./createSession";
import { killedByDaemonRestart } from "./SessionInterruption";
import { isUpdate } from "./isUpdate";

const MAX_PERSISTED_OUTPUT = 64 * 1024;

/** The tail of an `assist update` session's output, saved once shutdown marks
 * it interrupted: the update's own daemon restart would otherwise lose it, and
 * the restored done card has nothing else to show. */
export function updateOutputTail(session: Session): string | undefined {
	if (!killedByDaemonRestart(session.interrupted) || !isUpdate(session))
		return undefined;
	return session.scrollback.slice(-MAX_PERSISTED_OUTPUT) || undefined;
}
