import type {
	AnswerPromptMessage,
	BrowserReply,
	PromptAnswer,
} from "../../../extension/browserLink/types";
import { grantRefusal } from "../../../extension/siteGrant/grantRefusal";
import { asksForGrant } from "./asksForGrant";
import type { LinkParts } from "./LinkParts";
import { relayError } from "./relayError";

export function askToAnswerPrompt<S extends { send: (data: string) => void }>({
	replies,
	grants,
}: LinkParts<S>) {
	/** Answers the prompt that the pending request `prompt` waits on. */
	return async (
		prompt: string,
		answer: PromptAnswer,
		timeoutMs: number,
	): Promise<BrowserReply> => {
		const ws = replies.socketOf(prompt);
		const waiting = grants.waitingOn(prompt);
		if (!ws || !waiting)
			throw relayError("no browser request is waiting on that prompt", 404);
		if (waiting.ask)
			return replies.send(ws, timeoutMs, (id) => {
				const message: AnswerPromptMessage = {
					type: "answer-prompt",
					id,
					prompt,
					answer,
				};
				ws.send(JSON.stringify(message));
			});
		const { wants } = waiting;
		const error =
			answer === "allow" || !asksForGrant(wants)
				? undefined
				: grantRefusal(answer === "deny" ? "denied" : "closed", wants);
		if (!error) throw relayError("this has to be answered in Firefox", 409);
		// why: an older extension cannot be told, but the command can still stop waiting on it
		replies.settle(prompt, { ok: false, error });
		return { ok: true, result: { tabUrl: "" } };
	};
}
