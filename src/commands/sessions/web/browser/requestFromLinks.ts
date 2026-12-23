import type {
	BrowserRelayReply,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { askLink } from "./askLink";
import type { OnGrant } from "./createGrantListeners";
import type { LinkParts } from "./LinkParts";
import { relayToLinks } from "./relayToLinks";

export function requestFromLinks<S extends { send: (data: string) => void }>({
	state,
	replies,
	raises,
	grants,
}: LinkParts<S>) {
	return async (
		request: BrowserRequest,
		timeoutMs: number,
		choice?: string,
		onGrant?: OnGrant,
	): Promise<BrowserRelayReply> => {
		const links = await state.connected(choice, {
			awaitReconnect: request.op !== "status",
		});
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
	};
}
