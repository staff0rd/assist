import type {
	BrowserReply,
	SigninValues,
	SubmitSigninMessage,
} from "../../../extension/browserLink/types";
import type { LinkParts } from "./LinkParts";
import { relayError } from "./relayError";

export function askToSubmitSignin<S extends { send: (data: string) => void }>({
	replies,
	grants,
}: LinkParts<S>) {
	/** Passes the user's details to the browser whose pending request `prompt` asked for them. */
	return async (
		prompt: string,
		values: SigninValues,
		timeoutMs: number,
	): Promise<BrowserReply> => {
		const ws = replies.socketOf(prompt);
		if (!ws || !grants.waitingOn(prompt)?.ask?.signin)
			throw relayError(
				"this sign-in request is not open on this assist web server, so nothing was filled",
				404,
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
