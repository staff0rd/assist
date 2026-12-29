import type { CollectionStopError } from "./CollectionStopError";
import { inspect } from "./pageFailure";
import { type StopCode, stopPolicy } from "./stopPolicy";

/** `cached` and `paused` made no request to Reddit; only `completed` confirmed the signed-out feed and read as much of it as was needed. */
type CollectionOutcome =
	| "cached"
	| "completed"
	| "limited"
	| "failed"
	| "paused";

export type CollectionEnd = {
	outcome: CollectionOutcome;
	stop?: CollectionStopError;
};

export type Collection = {
	outcome: CollectionOutcome;
	reasonCode: StopCode | "enough-stored" | "collected";
	/** Whether collection stays paused until a person acts and runs `resume`. */
	interventionRequired: boolean;
	nextAction: string | null;
};

export function describeCollection({
	outcome,
	stop,
}: CollectionEnd): Collection {
	if (!stop)
		return {
			outcome,
			reasonCode: outcome === "cached" ? "enough-stored" : "collected",
			interventionRequired: false,
			nextAction: null,
		};
	const { pauses = false, nextAction } = stopPolicy(stop.code);
	const action = stop.failure?.nextAction ?? nextAction;
	return {
		outcome,
		reasonCode: stop.code,
		interventionRequired: pauses,
		nextAction: pauses
			? `${action ?? inspect} Then run \`assist reddit-images resume\`.`
			: (action ?? null),
	};
}
