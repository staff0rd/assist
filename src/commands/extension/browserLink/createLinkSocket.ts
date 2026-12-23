import { assistServerUrl } from "../sendToAssist/assistServerUrl";
import { createLinkRetry } from "./createLinkRetry";
import { openLinkSocket } from "./openLinkSocket";
import { sendLinkMessage } from "./sendLinkMessage";
import { serverAnswers } from "./serverAnswers";
import type { BrowserLinkMessage } from "./types";

/** Keeps one socket open to the assist web server, reopening it when it drops. */
export function createLinkSocket(
	prepareHello: () => Promise<() => BrowserLinkMessage>,
	onAgentProfile: (profile: string) => Promise<void>,
) {
	let socket: WebSocket | undefined;
	let introduce = (): void => undefined;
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
		const ws = openLinkSocket(server, {
			onOpen: () => {
				retry.connected();
				introduce();
			},
			onClose: (closed) => {
				if (socket !== closed) return;
				socket = undefined;
				retry.schedule();
			},
			onAgentProfile,
		});
		socket = ws;
		introduce = () => sendLinkMessage(ws, hello());
	}

	return {
		ensure,
		/** Says hello again on an open link, for when what it says has changed. */
		introduce: (): void => introduce(),
		send(message: BrowserLinkMessage): void {
			if (socket) sendLinkMessage(socket, message);
		},
		close: (): void => socket?.close(),
	};
}
