import { browserApi } from "./browserApi";
import { openPrompts } from "./openPrompts";
import { raisedReplies } from "./raisedReplies";
import { runBrowserRequest } from "./runBrowserRequest";
import { showPrompt } from "./showPrompt";
import type {
	BrowserRaisedMessage,
	BrowserRelayRequest,
	BrowserReply,
	ShowPromptMessage,
} from "./types";
import { sendLinkMessage } from "./sendLinkMessage";
import { windowRaiser } from "./windowRaiser";

const failed = (error: unknown): BrowserReply => ({
	ok: false,
	error: error instanceof Error ? error.message : String(error),
});

export async function answerRelayRequest(
	ws: WebSocket,
	data: unknown,
): Promise<void> {
	let request: BrowserRelayRequest | BrowserRaisedMessage | ShowPromptMessage;
	try {
		request = JSON.parse(String(data)) as typeof request;
	} catch {
		return;
	}
	const { id } = request;
	if (request.type === "raised") raisedReplies.settle(id, request.ok);
	if (request.type === "show-prompt") {
		const reply = await showPrompt(browserApi(), ws, request).catch(failed);
		sendLinkMessage(ws, { ...reply, type: "response", id });
	}
	if (request.type !== "request") return;
	const reply = await runBrowserRequest(request, {
		raiseWindow: windowRaiser(browserApi(), ws, request),
		onGrant: (progress) =>
			sendLinkMessage(ws, { ...progress, type: "grant", id }),
		trackPrompt: (locate) => openPrompts.add(id, locate),
	}).catch(failed);
	sendLinkMessage(ws, { ...reply, type: "response", id });
}
