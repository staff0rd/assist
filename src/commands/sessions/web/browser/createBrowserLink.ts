import type {
	BrowserRelayReply,
	BrowserReply,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { askLink } from "./askLink";
import { createLinkState, type LinkStateOptions } from "./createLinkState";
import { relayToLinks } from "./relayToLinks";
import { logLinkHello } from "./logLinkHello";
import { parseLinkMessage } from "./parseLinkMessage";
import { createPendingReplies } from "./createPendingReplies";

export type LinkSocket = {
	send: (data: string) => void;
	on(event: "message", listener: (data: unknown) => void): unknown;
	on(event: "close", listener: () => void): unknown;
};

export function createBrowserLink(options: LinkStateOptions = {}) {
	const state = createLinkState<LinkSocket>(options);
	const replies = createPendingReplies<LinkSocket>();

	function onMessage(ws: LinkSocket, raw: unknown): void {
		const message = parseLinkMessage(raw);
		if (message?.type === "hello") {
			logLinkHello(message);
			state.open(ws, message);
		} else if (message?.type === "active") state.active(ws);
		else if (message?.type === "response") {
			const { type: _type, id, ...reply } = message;
			replies.settle(id, reply as BrowserReply);
		}
	}

	return {
		attach(ws: LinkSocket): void {
			ws.on("message", (data) => onMessage(ws, data));
			ws.on("close", () => {
				console.log("browser link: socket closed");
				state.close(ws);
				replies.dropSocket(ws);
			});
		},

		connectedVersion: (): string | undefined => state.ranked()[0]?.version,

		async request(
			request: BrowserRequest,
			timeoutMs: number,
			choice?: string,
		): Promise<BrowserRelayReply> {
			const links = await state.connected(choice);
			const browsers = state.ranked().map((link) => link.browser);
			const ask = askLink(replies, request, timeoutMs, browsers);
			return relayToLinks(links, request, ask);
		},
	};
}
