import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { Session } from "./types";

/** The command waiting on the open preview with this key: the newest, as an earlier one with the same key was superseded. */
export function newestWaitingCommand(
	session: Session,
	previewKey: string | undefined,
): PendingDeferredCommand | undefined {
	if (previewKey === undefined) return undefined;
	return session.deferredCommands
		?.filter((c) => c.previewKey === previewKey && !c.approved)
		.at(-1);
}
