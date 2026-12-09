import type {
	BrowserIdentity,
	BrowserRelayReply,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import type { Link } from "./createLinkState";
import type { createPendingReplies } from "./createPendingReplies";

type Socket = { send: (data: string) => void };

export function askLink<S extends Socket>(
	replies: ReturnType<typeof createPendingReplies<S>>,
	request: BrowserRequest,
	timeoutMs: number,
	browsers: BrowserIdentity[],
) {
	return async (link: Link<S>): Promise<BrowserRelayReply> => {
		const reply = await replies.send(link.ws, timeoutMs, (id) =>
			link.ws.send(JSON.stringify({ ...request, type: "request", id })),
		);
		return { ...reply, version: link.version, browser: link.browser, browsers };
	};
}
