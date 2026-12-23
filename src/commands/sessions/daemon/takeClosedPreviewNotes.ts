import { daemonLog } from "./daemonLog";
import type { Session } from "./types";

export function takeClosedPreviewNotes(
	session: Session | undefined,
): string | undefined {
	const notes = session?.closedPreviewNotes;
	if (!session || !notes?.length) return undefined;
	session.closedPreviewNotes = undefined;
	daemonLog(
		`session ${session.id} ${notes.length} closed preview note(s) attached to message`,
	);
	return notes.join("\n");
}
