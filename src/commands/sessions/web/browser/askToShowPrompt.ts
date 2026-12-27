import type {
	BrowserReply,
	ShowPromptMessage,
} from "../../../extension/browserLink/types";
import type { LinkParts } from "./LinkParts";
import { relayError } from "./relayError";

export function askToShowPrompt<S extends { send: (data: string) => void }>({
	state,
	replies,
	raises,
}: LinkParts<S>) {
	/** Brings the prompt that the pending request `prompt` waits on to the front. */
	return async (prompt: string, timeoutMs: number): Promise<BrowserReply> => {
		const ws = replies.socketOf(prompt);
		const browserId = ws && state.browserId(ws);
		if (!ws || browserId === undefined)
			throw relayError("no browser request is waiting on that prompt", 404);
		raises.promptShown(replies.ownerOf(prompt));
		return replies.send(ws, timeoutMs, (id) => {
			const message: ShowPromptMessage = {
				type: "show-prompt",
				id,
				prompt,
				raise: raises.offer(browserId, id),
			};
			ws.send(JSON.stringify(message));
		});
	};
}
