import { CollectionStopError } from "./CollectionStopError";
import type { pageEvidence } from "./pageEvidence";
import { inspect, type PageFailure } from "./pageFailure";
import { safeRedditUrl } from "./safeRedditUrl";
import type { StopCode } from "./stopPolicy";

/** A stop caused by what a loaded page showed, carrying the evidence for it. */
export function pageStop(
	evidence: ReturnType<typeof pageEvidence>,
	url: string,
	code: StopCode,
	reason: PageFailure["reason"],
	nextAction: PageFailure["nextAction"] = inspect,
	interaction: PageFailure["interaction"] = "unknown",
): CollectionStopError {
	return new CollectionStopError(code, reason, url, {
		...evidence,
		at: Date.now(),
		url: safeRedditUrl(url),
		reason,
		nextAction,
		interaction,
	});
}
