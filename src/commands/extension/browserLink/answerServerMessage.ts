import { adoptMarkedWindows } from "./adoptMarkedWindows";
import { answerPromptMessage } from "./answerPromptMessage";
import { browserApi } from "./browserApi";
import type {
	AdoptWindowsMessage,
	AnswerPromptMessage,
	BrowserReply,
	ShowPromptMessage,
} from "./types";

/** Does what the web server asks for itself, rather than for a command. */
export function answerServerMessage(
	ws: WebSocket,
	message: ShowPromptMessage | AnswerPromptMessage | AdoptWindowsMessage,
): Promise<BrowserReply> {
	return message.type === "adopt-windows"
		? adoptMarkedWindows(browserApi(), message)
		: answerPromptMessage(ws, message);
}
