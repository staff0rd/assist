/** Why collection ended early. `blocked` means Reddit or i.redd.it refused or answered with something other than what was asked for. */
export class CollectionStopError extends Error {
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
		readonly url?: string,
	) {
		super(url ? `${reason} (${url})` : reason);
		this.name = "CollectionStopError";
	}
}
