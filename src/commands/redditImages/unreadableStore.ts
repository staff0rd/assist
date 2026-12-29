import { errorCode } from "./errorCode";
import type { ReadResult } from "./types";
import { ReadLockedError } from "./withReadLock";

function causeOf(error: unknown): { reason: string; nextAction: string } {
	if (error instanceof ReadLockedError)
		return { reason: error.message, nextAction: "Retry later." };
	const code = errorCode(error);
	if (code === "ERR_DLOPEN_FAILED")
		return {
			reason: `assist's SQLite module could not be loaded (${code})`,
			nextAction:
				"Reinstall assist's dependencies with the Node version that runs it.",
		};
	return {
		reason: `could not use the local Reddit image store${code ? ` (${code})` : ""}`,
		nextAction: "Check the store in ~/.assist/reddit-images and retry.",
	};
}

/** What a read prints when it could not use the store, so that its JSON stays parseable. */
export function unreadableStore(count: number, error: unknown): ReadResult {
	const { reason, nextAction } = causeOf(error);
	return {
		images: [],
		collection: {
			outcome: "failed",
			reasonCode: "local-error",
			interventionRequired: false,
			nextAction,
		},
		shortfall: { repeated: 0, missing: count, reason },
	};
}
