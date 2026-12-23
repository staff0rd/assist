import type { PrPreview } from "../../../../../../../../../shared/SessionInfoBase";
import { loadPersistedComments } from "../../../../../PrPreviewSlideInPane/PrPreviewPane/PersistedComment";

/** Whether a tab that is not on screen has comments its pane would load. */
export function hasSavedComments({
	requestId,
	supersedes,
}: PrPreview): boolean {
	return [requestId, supersedes].some(
		(id) => id !== undefined && loadPersistedComments(id).length > 0,
	);
}
