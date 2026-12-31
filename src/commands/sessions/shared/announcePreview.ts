import { newPreviewRef } from "./newPreviewRef";
import { previewAwaitingMessage } from "./previewAwaitingMessage";
import { previewLabel } from "./previewLabel";
import { deferredPreviewRef } from "./previewRefEnv";

/** Says that this command waits on a preview, and returns the reference that names it. */
export function announcePreview(title: string): string {
	console.log(previewAwaitingMessage);
	const given = deferredPreviewRef();
	if (given) return given;
	// why: only here, as the daemon's own run already told the agent when it took over the wait
	const ref = newPreviewRef();
	console.log(`Preview: ${previewLabel(title, ref)}`);
	return ref;
}
