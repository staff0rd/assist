import { answerServerMessage } from "./answerServerMessage";
import { browserApi } from "./browserApi";
import { failedReply } from "./failedReply";
import { openPrompts } from "./openPrompts";
import { parseServerMessage } from "./parseServerMessage";
import { raisedReplies } from "./raisedReplies";
import { runBrowserRequest } from "./runBrowserRequest";
import type { BrowserRelayRequest, BrowserReply } from "./types";
import { sendLinkMessage } from "./sendLinkMessage";
import { windowRaiser } from "./windowRaiser";

function runRequest(
	ws: WebSocket,
	request: BrowserRelayRequest,
): Promise<BrowserReply> {
	const { id } = request;
	return runBrowserRequest(request, {
		owner: request.owner,
		untilAnswered: request.untilAnswered,
		...windowRaiser(browserApi(), ws, request),
		onGrant: (progress) =>
			sendLinkMessage(ws, { ...progress, type: "grant", id }),
		trackPrompt: (prompt) =>
			openPrompts.add(id, prompt, request.untilAnswered ? ws : undefined),
	});
}

export async function answerRelayRequest(
	ws: WebSocket,
	data: unknown,
	onAgentProfile: (profile: string) => Promise<void>,
): Promise<void> {
	const message = parseServerMessage(data);
	if (!message) return;
	if (message.type === "agent") return onAgentProfile(message.profile);
	const { id } = message;
	if (message.type === "raised") return raisedReplies.settle(id, message.ok);
	const answer = {
		request: runRequest,
		"show-prompt": answerServerMessage,
		"answer-prompt": answerServerMessage,
		"submit-signin": answerServerMessage,
		"adopt-windows": answerServerMessage,
	}[message.type] as
		| ((ws: WebSocket, asked: typeof message) => Promise<BrowserReply>)
		| undefined;
	// why: a newer web server can send what this version does not know
	if (!answer) return;
	const reply = await answer(ws, message).catch(failedReply);
	sendLinkMessage(ws, { ...reply, type: "response", id });
}
