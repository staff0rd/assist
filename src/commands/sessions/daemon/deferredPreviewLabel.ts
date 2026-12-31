import { previewLabel } from "../shared/previewLabel";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";

/** How messages to the agent name the preview a deferred command waits on; undefined when its title is not known. */
export function deferredPreviewLabel({
	title,
	ref,
}: PendingDeferredCommand): string | undefined {
	return title === undefined ? undefined : previewLabel(title, ref);
}
