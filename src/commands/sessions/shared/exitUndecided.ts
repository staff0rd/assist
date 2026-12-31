import { pendingPreviewMessage } from "./pendingPreviewMessage";
import type { PreviewDecision } from "./PreviewDecision";
import type { PreviewOutcome } from "./PreviewOutcome";
import { supersededPreviewMessage } from "./supersededPreviewMessage";

/** Ends the process when its preview was replaced or never opened, so only a decision is left to handle. */
export function exitUndecided(outcome: PreviewOutcome): PreviewDecision {
	if (outcome === "superseded") {
		console.log(supersededPreviewMessage);
		process.exit(0);
	}
	if ("pendingPreview" in outcome) {
		console.error(pendingPreviewMessage(outcome.pendingPreview));
		process.exit(1);
	}
	return outcome;
}
