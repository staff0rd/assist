import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { Session } from "./types";

/* why: once its preview is approved a deferred command has no preview left to
 * supersede, so a re-run of the same command would preview and run the same
 * work again while the first is still doing it. */
export function approvedRunningCommand(
	session: Session,
	previewKey: string | undefined,
): PendingDeferredCommand | undefined {
	return session.deferredCommands?.find(
		(c) => c.approved && c.previewKey === previewKey,
	);
}
