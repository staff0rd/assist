import type { BrowserReply } from "../../../extension/browserLink/types";
import { acceptAgentClaim } from "./acceptAgentClaim";
import { describeGrantProgress } from "./describeGrantProgress";
import type { LinkParts } from "./LinkParts";
import { logLinkHello } from "./logLinkHello";
import { parseLinkMessage } from "./parseLinkMessage";

export function linkMessageHandler<S extends { send: (data: string) => void }>({
	state,
	replies,
	raises,
	grants,
	claims,
}: LinkParts<S>) {
	async function raise(
		ws: S,
		{
			id,
			windowId,
			opened,
		}: { id: string; windowId: number; opened?: boolean },
	): Promise<void> {
		const browserId = state.browserId(ws);
		if (browserId === undefined || !replies.isPending(ws, id)) return;
		const ok = await raises.raise(browserId, id, windowId, opened);
		ws.send(JSON.stringify({ type: "raised", id, ok }));
	}

	return (ws: S, raw: unknown): void => {
		const message = parseLinkMessage(raw);
		if (message?.type === "hello") {
			const hello = acceptAgentClaim(claims, ws, message);
			logLinkHello(hello);
			state.open(ws, hello);
			raises.windowMayHaveClosed();
		} else if (message?.type === "active") state.active(ws);
		else if (message?.type === "raise")
			void raise(ws, message).catch(() => undefined);
		else if (message?.type === "window-closed") raises.windowMayHaveClosed();
		else if (message?.type === "grant" && replies.isPending(ws, message.id)) {
			console.log(`browser link: ${describeGrantProgress(message)}`);
			grants.tell(message.id, message);
		} else if (message?.type === "response") {
			const { type: _type, id, ...reply } = message;
			replies.settle(id, reply as BrowserReply);
		}
	};
}
