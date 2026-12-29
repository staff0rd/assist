import { CollectionStopError } from "./CollectionStopError";
import { snapshotReasons } from "./pageFailure";

export function snapshotFailure(error: unknown): never {
	const stop =
		error instanceof CollectionStopError
			? error
			: new CollectionStopError(
					"snapshot-missing",
					"Reddit snapshot unavailable",
				);
	stop.failure = {
		at: Date.now(),
		url: stop.url,
		snapshot: false,
		hasTitle: null,
		title: [],
		controls: [],
		wording: [],
		pool: "unknown",
		loginButton: null,
		challengeMarker: null,
		interaction: "unknown",
		reason:
			snapshotReasons.find((reason) => stop.reason.startsWith(reason)) ??
			"Reddit snapshot unavailable",
		nextAction: "Check agent browser access to Reddit and retry.",
	};
	throw stop;
}
