import { answerRelayRequest } from "./answerRelayRequest";
import { openPrompts } from "./openPrompts";
import { BROWSER_LINK_PATH } from "./types";

type LinkSocketEvents = {
	onOpen: () => void;
	onClose: (ws: WebSocket) => void;
	onAgentProfile: (profile: string) => Promise<void>;
};

export function openLinkSocket(
	server: string,
	{ onOpen, onClose, onAgentProfile }: LinkSocketEvents,
): WebSocket {
	const ws = new WebSocket(
		`${server.replace(/^http/, "ws")}${BROWSER_LINK_PATH}`,
	);
	ws.addEventListener("open", onOpen);
	ws.addEventListener(
		"message",
		(event) => void answerRelayRequest(ws, event.data, onAgentProfile),
	);
	ws.addEventListener("close", () => {
		openPrompts.closeOn(ws);
		onClose(ws);
	});
	return ws;
}
