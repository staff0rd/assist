import type { PageFailure } from "./pageFailure";
import { safeRedditUrl } from "./safeRedditUrl";

/** Why collection ended early. `blocked` means Reddit or i.redd.it refused or answered with something other than what was asked for. */
export class CollectionStopError extends Error {
	readonly url?: string;
	constructor(
		readonly kind:
			| "blocked"
			| "signed-in"
			| "no-posts"
			| "unavailable"
			| "cap"
			| "feed-end"
			| "page-limit",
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
