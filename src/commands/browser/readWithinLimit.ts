import {
	type BrowserOp,
	RUN_APPROVAL_TIMEOUT_MS,
	SITE_GRANT_TIMEOUT_MS,
} from "../extension/browserLink/types";
import type { createPromptWatch } from "./createPromptWatch";
import { createRequestLimit } from "./createRequestLimit";
import { readRelayResponse } from "./readRelayResponse";

const CLI_TIMEOUT_MS = SITE_GRANT_TIMEOUT_MS + 75_000;
const RUN_CLI_TIMEOUT_MS = CLI_TIMEOUT_MS + RUN_APPROVAL_TIMEOUT_MS;

/** Reads a request's response within its time limit, which `untilAnswered` stops while the user is asked. */
export async function readWithinLimit(
	send: (signal: AbortSignal) => Promise<Response>,
	op: BrowserOp,
	untilAnswered: boolean,
	watch: ReturnType<typeof createPromptWatch>,
): ReturnType<typeof readRelayResponse> {
	const limit = createRequestLimit(
		op === "run" ? RUN_CLI_TIMEOUT_MS : CLI_TIMEOUT_MS,
	);
	try {
		return await readRelayResponse(await send(limit.signal), {
			onWaiting: (line) => {
				if (untilAnswered) limit.pause();
				watch.waiting(line);
			},
			onAnswered: () => {
				watch.answered();
				if (untilAnswered) limit.start();
			},
		});
	} finally {
		limit.pause();
	}
}
