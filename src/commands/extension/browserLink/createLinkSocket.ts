import { assistServerUrl } from "../sendToAssist/assistServerUrl";
import { answerRelayRequest } from "./answerRelayRequest";
import { createLinkRetry } from "./createLinkRetry";
import { sendLinkMessage } from "./sendLinkMessage";
import { serverAnswers } from "./serverAnswers";
import { BROWSER_LINK_PATH, type BrowserLinkMessage } from "./types";

/** Keeps one socket open to the assist web server, reopening it when it drops. */
export function createLinkSocket(
	prepareHello: () => Promise<() => BrowserLinkMessage>,
) {
	let socket: WebSocket | undefined;
	let opening: Promise<void> | undefined;
	const retry = createLinkRetry(ensure);

	function ensure(): void {
		if (opening || (socket && socket.readyState <= WebSocket.OPEN)) return;
		opening = open()
			.catch(() => retry.schedule())
			.finally(() => {
				opening = undefined;
			});
	}

	async function open(): Promise<void> {
		const server = await assistServerUrl();
		if (!(await serverAnswers(server, retry.probeMs())))
			return retry.schedule();
		const hello = await prepareHello();
		const ws = new WebSocket(
			`${server.replace(/^http/, "ws")}${BROWSER_LINK_PATH}`,
		);
		socket = ws;
		ws.addEventListener("open", () => {
			retry.connected();
			sendLinkMessage(ws, hello());
		});
		ws.addEventListener(
			"message",
			(event) => void answerRelayRequest(ws, event.data),
		);
		ws.addEventListener("close", () => {
			if (socket !== ws) return;
			socket = undefined;
			retry.schedule();
		});
	}

	return {
		ensure,
		send(message: BrowserLinkMessage): void {
			if (socket) sendLinkMessage(socket, message);
		},
		close: (): void => socket?.close(),
	};
}
