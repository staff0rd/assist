import type {
	BrowserReply,
	SubmitSigninMessage,
} from "../../../extension/browserLink/types";
import type { LinkParts } from "./LinkParts";
import type { SigninSubmission } from "./parseSigninSubmission";
import { relayError } from "./relayError";

export function askToSubmitSignin<S extends { send: (data: string) => void }>({
	replies,
	grants,
}: LinkParts<S>) {
	/** Passes the user's details to the browser whose pending `request` asked for them. */
	return async (
		{ request: prompt, host, values }: SigninSubmission,
		timeoutMs: number,
	): Promise<BrowserReply> => {
		const ws = replies.socketOf(prompt);
		const asked = grants.waitingOn(prompt)?.ask?.signin;
		if (!ws || !asked)
			throw relayError(
				"this sign-in request is not open on this assist web server, so nothing was filled",
				404,
			);
		if (host !== undefined && host !== asked.host)
			throw relayError(
				`this request now asks for a sign-in to ${asked.host} and not ${host}, so nothing was filled`,
				409,
			);
		return replies.send(ws, timeoutMs, (id) => {
			const message: SubmitSigninMessage = {
				type: "submit-signin",
				id,
				prompt,
				values,
			};
			ws.send(JSON.stringify(message));
		});
	};
}
