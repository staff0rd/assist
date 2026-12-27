import { answerPromptMessage } from "./answerPromptMessage";
import { browserApi } from "./browserApi";
import { failedReply } from "./failedReply";
import { openPrompts } from "./openPrompts";
import { raisedReplies } from "./raisedReplies";
import { runBrowserRequest } from "./runBrowserRequest";
import type {
	AgentProfileMessage,
	AnswerPromptMessage,
	BrowserRaisedMessage,
	BrowserRelayRequest,
	ShowPromptMessage,
} from "./types";
import { sendLinkMessage } from "./sendLinkMessage";
import { windowRaiser } from "./windowRaiser";

export async function answerRelayRequest(
	ws: WebSocket,
	data: unknown,
	onAgentProfile: (profile: string) => Promise<void>,
): Promise<void> {
	let request:
		| BrowserRelayRequest
		| BrowserRaisedMessage
		| ShowPromptMessage
		| AnswerPromptMessage
		| AgentProfileMessage;
	try {
		request = JSON.parse(String(data)) as typeof request;
	} catch {
		return;
	}
	if (request.type === "agent") return onAgentProfile(request.profile);
	const { id } = request;
	if (request.type === "raised") raisedReplies.settle(id, request.ok);
	if (request.type === "show-prompt" || request.type === "answer-prompt") {
		const reply = await answerPromptMessage(ws, request).catch(failedReply);
		sendLinkMessage(ws, { ...reply, type: "response", id });
	}
	if (request.type !== "request") return;
	const reply = await runBrowserRequest(request, {
		owner: request.owner,
		untilAnswered: request.untilAnswered,
		...windowRaiser(browserApi(), ws, request),
		onGrant: (progress) =>
			sendLinkMessage(ws, { ...progress, type: "grant", id }),
		trackPrompt: (prompt) =>
			openPrompts.add(id, prompt, request.untilAnswered ? ws : undefined),
	}).catch(failedReply);
	sendLinkMessage(ws, { ...reply, type: "response", id });
}
