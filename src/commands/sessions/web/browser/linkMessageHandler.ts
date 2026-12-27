import type { BrowserReply } from "../../../extension/browserLink/types";
import { acceptAgentClaim } from "./acceptAgentClaim";
import { answerOpening } from "./answerOpening";
import { answerRaise } from "./answerRaise";
import { describeGrantProgress } from "./describeGrantProgress";
import type { LinkParts } from "./LinkParts";
import { logLinkHello } from "./logLinkHello";
import { parseLinkMessage } from "./parseLinkMessage";

export function linkMessageHandler<S extends { send: (data: string) => void }>(
	parts: LinkParts<S>,
) {
	const { state, replies, raises, grants, claims } = parts;
	return (ws: S, raw: unknown): void => {
		const message = parseLinkMessage(raw);
		if (message?.type === "hello") {
			const hello = acceptAgentClaim(claims, ws, message);
			logLinkHello(hello);
			state.open(ws, hello);
			raises.windowMayHaveClosed();
		} else if (message?.type === "active") state.active(ws);
		else if (message?.type === "raise")
			void answerRaise(parts, ws, message).catch(() => undefined);
		else if (message?.type === "opening")
			void answerOpening(parts, ws, message.id).catch(() => undefined);
		else if (message?.type === "window-closed") raises.windowMayHaveClosed();
		else if (message?.type === "grant" && replies.isPending(ws, message.id)) {
			console.log(`browser link: ${describeGrantProgress(message)}`);
			if (message.state === "waiting")
				raises.promptShown(replies.ownerOf(message.id));
			grants.tell(message.id, message);
		} else if (message?.type === "response") {
			const { type: _type, id, ...reply } = message;
			replies.settle(id, reply as BrowserReply);
		}
	};
}
