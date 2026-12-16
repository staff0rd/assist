import type { PersistedOpenPreview } from "./persistedOpenPreviewSchema";
import type { PersistedSession } from "./persistedSessionSchema";

export function restoredOpenPreviews(
	persisted: PersistedSession,
): PersistedOpenPreview[] {
	return (
		persisted.openPreviews ??
		(persisted.openPreviewKeys ?? []).map((previewKey) => ({ previewKey }))
	);
}
