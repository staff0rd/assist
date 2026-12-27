import type {
	BrowserIdentity,
	BrowserRelayReply,
	BrowserRequest,
	WindowOwner,
} from "../../../extension/browserLink/types";
import type { createGrantListeners, OnGrant } from "./createGrantListeners";
import type { Link } from "./createLinkState";
import type { createPendingReplies } from "./createPendingReplies";
import type { createWindowRaises } from "./createWindowRaises";
import { relayedAsk } from "./relayedAsk";

type Socket = { send: (data: string) => void };

export function askLink<S extends Socket>(
	replies: ReturnType<typeof createPendingReplies<S>>,
	request: BrowserRequest & { owner?: WindowOwner },
	timeoutMs: number,
	browsers: BrowserIdentity[],
	raises: Pick<ReturnType<typeof createWindowRaises>, "offer" | "takeNotice">,
	grants: ReturnType<typeof createGrantListeners>,
	onGrant?: OnGrant,
) {
	return async (link: Link<S>): Promise<BrowserRelayReply> => {
		let asked = "";
		const write = (id: string) => {
			asked = id;
			grants.listen(id, (progress) =>
				onGrant?.({ ...progress, ask: relayedAsk(progress, link.browser) }),
			);
			link.ws.send(
				JSON.stringify({
					...request,
					type: "request",
					id,
					raise: raises.offer(link.browser.id, id),
				}),
			);
		};
		let notice: string | undefined;
		const reply = await replies
			.send(link.ws, timeoutMs, write, request.owner)
			.finally(() => {
				grants.forget(asked);
				notice = raises.takeNotice(asked);
			});
		return {
			...reply,
			notice,
			version: link.version,
			browser: link.browser,
			browsers,
		};
	};
}
