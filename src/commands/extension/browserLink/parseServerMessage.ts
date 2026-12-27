import type {
	AdoptWindowsMessage,
	AgentProfileMessage,
	AnswerPromptMessage,
	BrowserRaisedMessage,
	BrowserRelayRequest,
	ShowPromptMessage,
} from "./types";

type ServerMessage =
	| BrowserRelayRequest
	| BrowserRaisedMessage
	| ShowPromptMessage
	| AnswerPromptMessage
	| AdoptWindowsMessage
	| AgentProfileMessage;

export function parseServerMessage(data: unknown): ServerMessage | undefined {
	try {
		return JSON.parse(String(data)) as ServerMessage;
	} catch {
		return undefined;
	}
}
