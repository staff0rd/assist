import type { BrowserReply } from "../../../extension/browserLink/types";
import type { createGrantListeners } from "./createGrantListeners";
import type { createLinkState } from "./createLinkState";
import type { createPendingReplies } from "./createPendingReplies";
import type { createWindowRaises } from "./createWindowRaises";
import { describeGrantProgress } from "./describeGrantProgress";
import { logLinkHello } from "./logLinkHello";
import { parseLinkMessage } from "./parseLinkMessage";

export function linkMessageHandler<S extends { send: (data: string) => void }>(
	state: ReturnType<typeof createLinkState<S>>,
	replies: ReturnType<typeof createPendingReplies<S>>,
	raises: ReturnType<typeof createWindowRaises>,
	grants: ReturnType<typeof createGrantListeners>,
) {
	async function raise(ws: S, id: string, windowId: number): Promise<void> {
		const browserId = state.browserId(ws);
		if (browserId === undefined || !replies.isPending(ws, id)) return;
		await raises.raise(browserId, id, windowId);
		ws.send(JSON.stringify({ type: "raised", id }));
	}

	return (ws: S, raw: unknown): void => {
		const message = parseLinkMessage(raw);
		if (message?.type === "hello") {
			logLinkHello(message);
			state.open(ws, message);
		} else if (message?.type === "active") state.active(ws);
		else if (message?.type === "raise")
			void raise(ws, message.id, message.windowId).catch(() => undefined);
		else if (message?.type === "grant" && replies.isPending(ws, message.id)) {
			console.log(`browser link: ${describeGrantProgress(message)}`);
			grants.tell(message.id, message);
		} else if (message?.type === "response") {
			const { type: _type, id, ...reply } = message;
			replies.settle(id, reply as BrowserReply);
		}
	};
}
