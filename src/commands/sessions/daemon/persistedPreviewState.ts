import { persistedOpenPreviews } from "./persistedOpenPreviews";
import type { PersistedSession } from "./persistedSessionSchema";
import type { Session } from "./types";

/** What a session persists about its previews and the commands waiting on them. */
export function persistedPreviewState(
	session: Session,
): Partial<PersistedSession> {
	return {
		highLevelReviewHead: session.highLevelReviewHead,
		keptNewSessionSettings: session.keptNewSessionSettings,
		pendingDeferredResults: session.pendingDeferredResults,
		closedPreviewNotes: session.closedPreviewNotes,
		deferredCommands: session.deferredCommands,
		openPreviews: persistedOpenPreviews(session),
	};
}
