import { CollectionStopError } from "./CollectionStopError";
import type { pageEvidence } from "./pageEvidence";
import { inspect, type PageFailure } from "./pageFailure";
import { safeRedditUrl } from "./safeRedditUrl";

/** A stop caused by what a loaded page showed, carrying the evidence for it. */
export function pageStop(
	evidence: ReturnType<typeof pageEvidence>,
	url: string,
	kind: CollectionStopError["kind"],
	reason: PageFailure["reason"],
	nextAction: PageFailure["nextAction"] = inspect,
	interaction: PageFailure["interaction"] = "unknown",
): CollectionStopError {
	return new CollectionStopError(kind, reason, url, {
		...evidence,
		at: Date.now(),
		url: safeRedditUrl(url),
		reason,
		nextAction,
		interaction,
	});
}
