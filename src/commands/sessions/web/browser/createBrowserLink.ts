import type { LinkPresenceOptions } from "./createLinkPresence";
import { askToAnswerPrompt } from "./askToAnswerPrompt";
import { askToShowPrompt } from "./askToShowPrompt";
import { createAgentClaims } from "./createAgentClaims";
import { createGrantListeners } from "./createGrantListeners";
import { createLinkState } from "./createLinkState";
import {
	createWindowRaises,
	type RaiseMarkedWindow,
} from "./createWindowRaises";
import { requestFromLinks } from "./requestFromLinks";
import { linkMessageHandler } from "./linkMessageHandler";
import { createPendingReplies } from "./createPendingReplies";
import type { WindowTiler } from "./tileOpenedWindow";

export type LinkSocket = {
	send: (data: string) => void;
	on(event: "message", listener: (data: unknown) => void): unknown;
	on(event: "close", listener: () => void): unknown;
};

export function createBrowserLink({
	raiseMarked,
	tiler,
	...options
}: LinkPresenceOptions & {
	raiseMarked?: RaiseMarkedWindow;
	tiler?: WindowTiler;
} = {}) {
	const state = createLinkState<LinkSocket>(options);
	const replies = createPendingReplies<LinkSocket>();
	const parts = {
		state,
		replies,
		claims: createAgentClaims(options.now),
		grants: createGrantListeners(),
		raises: createWindowRaises(raiseMarked, tiler),
	};
	const onMessage = linkMessageHandler(parts);

	return {
		attach(ws: LinkSocket): void {
			ws.on("message", (data) => onMessage(ws, data));
			ws.on("close", () => {
				console.log("browser link: socket closed");
				state.close(ws);
				replies.dropSocket(ws);
				parts.raises.windowMayHaveClosed();
			});
		},

		connectedVersion: (): string | undefined => state.ranked()[0]?.version,

		browsers: () => state.ranked().map((link) => link.browser),

		issueAgentClaim: parts.claims.issue,

		showPrompt: askToShowPrompt(parts),

		answerPrompt: askToAnswerPrompt(parts),

		request: requestFromLinks(parts),
	};
}
