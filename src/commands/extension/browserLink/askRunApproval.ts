import { showRunApproval } from "./showRunApproval";
import {
	type ProbeRequest,
	RUN_APPROVAL_TIMEOUT_MS,
	type RunApproval,
} from "./types";

/** Shows this page's panel for a script, and says what the user decided and on which host. */
export const askRunApproval = async ({
	code,
	untilAnswered,
	approval,
}: Extract<ProbeRequest, { op: "run" }>): Promise<RunApproval> => ({
	decision: await showRunApproval(
		code,
		untilAnswered ? undefined : RUN_APPROVAL_TIMEOUT_MS,
		approval,
	),
	host: location.host,
});
