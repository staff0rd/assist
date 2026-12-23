import type {
	BrowserIdentity,
	BrowserRelayReply,
	BrowserRequest,
	WindowOwner,
	RaiseOffer,
} from "../../../extension/browserLink/types";
import type { createGrantListeners, OnGrant } from "./createGrantListeners";
import type { Link } from "./createLinkState";
import type { createPendingReplies } from "./createPendingReplies";

type Socket = { send: (data: string) => void };

export function askLink<S extends Socket>(
	replies: ReturnType<typeof createPendingReplies<S>>,
	request: BrowserRequest & { owner?: WindowOwner },
	timeoutMs: number,
	browsers: BrowserIdentity[],
	raiseOffer: (browserId: string, id: string) => RaiseOffer | undefined,
	grants: ReturnType<typeof createGrantListeners>,
	onGrant?: OnGrant,
) {
	return async (link: Link<S>): Promise<BrowserRelayReply> => {
		let asked = "";
		const write = (id: string) => {
			asked = id;
			grants.listen(id, onGrant);
			link.ws.send(
				JSON.stringify({
					...request,
					type: "request",
					id,
					raise: raiseOffer(link.browser.id, id),
				}),
			);
		};
		const reply = await replies
			.send(link.ws, timeoutMs, write, request.owner)
			.finally(() => grants.forget(asked));
		return { ...reply, version: link.version, browser: link.browser, browsers };
	};
}
