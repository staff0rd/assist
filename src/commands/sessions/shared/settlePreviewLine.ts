import { parsePreviewDecision } from "./parsePreviewDecision";
import { replacedPreviewMessage } from "./replacedPreviewMessage";
import type { PreviewOutcome } from "./PreviewOutcome";

/** Finishes the wait on a preview if this line from the daemon ends it. `quiet` keeps a replaced preview out of the output. */
export function settlePreviewLine(
	line: string,
	requestId: string,
	finish: (error?: Error, outcome?: PreviewOutcome) => void,
	quiet = false,
): void {
	const incoming = parsePreviewDecision(line, requestId);
	if (!incoming) return;
	if (incoming.kind === "error") finish(new Error(incoming.message));
	else if (incoming.kind === "replaced") {
		if (!quiet) console.log(replacedPreviewMessage(incoming.title));
	} else if (incoming.kind === "superseded") finish(undefined, "superseded");
	else if (incoming.kind === "pending")
		finish(undefined, { pendingPreview: incoming.pending });
	else finish(undefined, incoming.decision);
}
