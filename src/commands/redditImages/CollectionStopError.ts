import type { PageFailure } from "./pageFailure";
import { safeRedditUrl } from "./safeRedditUrl";
import type { StopCode } from "./stopPolicy";

/** Why collection ended early. */
export class CollectionStopError extends Error {
	readonly url?: string;
	constructor(
		readonly code: StopCode,
		readonly reason: string,
		url?: string,
		public failure?: PageFailure,
	) {
		url = safeRedditUrl(url);
		super(url ? `${reason} (${url})` : reason);
		this.url = url;
		this.name = "CollectionStopError";
	}
}
