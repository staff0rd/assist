import { deferredCommandLabel } from "./deferredCommandLabel";
import { deferredPreviewLabel } from "./deferredPreviewLabel";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";

/** Names a deferred command to the agent, with the preview it waits on. */
export function deferredCommandName(command: PendingDeferredCommand): string {
	const preview = deferredPreviewLabel(command);
	return `\`assist ${deferredCommandLabel(command.argv)}\`${preview ? ` for the preview ${preview}` : ""}`;
}
