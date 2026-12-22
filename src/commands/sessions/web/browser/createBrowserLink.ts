import type {
	BrowserRelayReply,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { askLink } from "./askLink";
import { createGrantListeners, type OnGrant } from "./createGrantListeners";
import { createLinkState, type LinkStateOptions } from "./createLinkState";
import {
	createWindowRaises,
	type RaiseMarkedWindow,
} from "./createWindowRaises";
import { relayToLinks } from "./relayToLinks";
import { linkMessageHandler } from "./linkMessageHandler";
import { createPendingReplies } from "./createPendingReplies";

export type LinkSocket = {
	send: (data: string) => void;
	on(event: "message", listener: (data: unknown) => void): unknown;
	on(event: "close", listener: () => void): unknown;
};

export function createBrowserLink({
	raiseMarked,
	...options
}: LinkStateOptions & { raiseMarked?: RaiseMarkedWindow } = {}) {
	const state = createLinkState<LinkSocket>(options);
	const replies = createPendingReplies<LinkSocket>();
	const grants = createGrantListeners();
	const raises = createWindowRaises(raiseMarked);
	const onMessage = linkMessageHandler(state, replies, raises, grants);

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
			onGrant?: OnGrant,
		): Promise<BrowserRelayReply> {
			const links = await state.connected(choice);
			const browsers = state.ranked().map((link) => link.browser);
			const ask = askLink(
				replies,
				request,
				timeoutMs,
				browsers,
				raises.offer,
				grants,
				onGrant,
			);
			return relayToLinks(links, request, ask);
		},
	};
}
