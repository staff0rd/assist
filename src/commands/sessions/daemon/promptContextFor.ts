import { openPreviewsNote } from "../shared/openPreviewsNote";
import { takeClosedPreviewNotes } from "./takeClosedPreviewNotes";
import type { Session } from "./types";

/** What the agent is told beside the user's message: previews closed since the last one, then those still open. */
export function promptContextFor(
	session: Session | undefined,
): string | undefined {
	const parts = [
		takeClosedPreviewNotes(session),
		openPreviewsNote((session?.openPreviewEntries ?? []).map((e) => e.preview)),
	].filter((part) => part !== undefined);
	return parts.length > 0 ? parts.join("\n\n") : undefined;
}
