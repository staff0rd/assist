import { CollectionStopError } from "./CollectionStopError";

export function snapshotFailure(error: unknown): never {
	const stop =
		error instanceof CollectionStopError
			? error
			: new CollectionStopError("unavailable", "Reddit snapshot unavailable");
	stop.failure = {
		at: Date.now(),
		url: stop.url,
		snapshot: false,
		title: [],
		controls: [],
		wording: [],
		pool: "unknown",
		loginButton: null,
		challengeMarker: null,
		interaction: "unknown",
		reason: "Reddit snapshot unavailable",
		nextAction: "Check agent browser access to Reddit and retry.",
	};
	throw stop;
}
