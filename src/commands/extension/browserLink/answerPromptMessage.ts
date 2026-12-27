import { answerPrompt } from "./answerPrompt";
import { browserApi } from "./browserApi";
import { showPrompt } from "./showPrompt";
import type {
	AnswerPromptMessage,
	BrowserReply,
	ShowPromptMessage,
} from "./types";

export function answerPromptMessage(
	ws: WebSocket,
	message: ShowPromptMessage | AnswerPromptMessage,
): Promise<BrowserReply> {
	return message.type === "show-prompt"
		? showPrompt(browserApi(), ws, message)
		: answerPrompt(message);
}
