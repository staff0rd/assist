import { adoptMarkedWindows } from "./adoptMarkedWindows";
import { answerPromptMessage } from "./answerPromptMessage";
import { browserApi } from "./browserApi";
import { submitPromptSignin } from "./submitPromptSignin";
import type {
	AdoptWindowsMessage,
	AnswerPromptMessage,
	BrowserReply,
	ShowPromptMessage,
	SubmitSigninMessage,
} from "./types";

/** Does what the web server asks for itself, rather than for a command. */
export function answerServerMessage(
	ws: WebSocket,
	message:
		| ShowPromptMessage
		| AnswerPromptMessage
		| AdoptWindowsMessage
		| SubmitSigninMessage,
): Promise<BrowserReply> {
	if (message.type === "submit-signin") return submitPromptSignin(message);
	return message.type === "adopt-windows"
		? adoptMarkedWindows(browserApi(), message)
		: answerPromptMessage(ws, message);
}
