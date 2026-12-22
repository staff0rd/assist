import { browserApi } from "./browserApi";
import { raisedReplies } from "./raisedReplies";
import { runBrowserRequest } from "./runBrowserRequest";
import type { BrowserRaisedMessage, BrowserRelayRequest } from "./types";
import { sendLinkMessage } from "./sendLinkMessage";
import { windowRaiser } from "./windowRaiser";

export async function answerRelayRequest(
	ws: WebSocket,
	data: unknown,
): Promise<void> {
	let request: BrowserRelayRequest | BrowserRaisedMessage;
	try {
		request = JSON.parse(String(data)) as typeof request;
	} catch {
		return;
	}
	if (request.type === "raised") raisedReplies.settle(request.id);
	if (request.type !== "request") return;
	const { id } = request;
	const reply = await runBrowserRequest(request, {
		raiseWindow: windowRaiser(browserApi(), ws, request),
		onGrant: (progress) =>
			sendLinkMessage(ws, { ...progress, type: "grant", id }),
	}).catch((error: unknown) => ({
		ok: false as const,
		error: error instanceof Error ? error.message : String(error),
	}));
	sendLinkMessage(ws, { ...reply, type: "response", id });
}
