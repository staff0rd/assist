import type { ReadResult } from "./types";

/** What a read prints when the store fails it, so that its JSON stays parseable. */
export function unreadableStore(count: number): ReadResult {
	return {
		images: [],
		collection: {
			outcome: "failed",
			reasonCode: "local-error",
			interventionRequired: false,
			nextAction: "Check the store in ~/.assist/reddit-images and retry.",
		},
		shortfall: {
			repeated: 0,
			missing: count,
			reason: "could not use the local Reddit image store",
		},
	};
}
