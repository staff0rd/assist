import {
	type SigninValues,
	SUBMIT_SIGNIN_PATH,
} from "../../../../../../../extension/browserLink/types";
import { apiFetch } from "../../../../apiFetch";
import { reportCaughtError } from "../../../../clientFailures/reportCaughtError";
import { failedResponseError } from "../../../../failedResponseError";
import { withNode } from "../../../../withNode";
import type { SigninAsk } from "./useSigninForm";
import { unansweredByPeer } from "../../../../../../shared/unansweredByPeer";

// why: the reply comes once the form is submitted, which first waits for other commands on the tab
const TIMEOUT_MS = 75_000;

/** Sends the details to the web server that holds the request, for `host` only, and returns why they were not taken, if they were not. */
export async function sendSignin(
	{ request, host }: Pick<SigninAsk, "request" | "host">,
	values: SigninValues,
	node?: string,
): Promise<string | undefined> {
	try {
		const response = await apiFetch(withNode(SUBMIT_SIGNIN_PATH, node), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ ...values, request, host }),
			timeoutMs: TIMEOUT_MS,
		});
		if (response.ok) return undefined;
		return (
			unansweredByPeer(response, node) ??
			(await failedResponseError(response)) ??
			"assist did not take it"
		);
	} catch (error) {
		reportCaughtError(error, "sending a sign-in");
		return "assist could not be reached, so check the page in Firefox before trying again";
	}
}
