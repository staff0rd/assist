import type {
	BrowserChoice,
	BrowserRelayReply,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { askLink } from "./askLink";
import type { OnGrant } from "./createGrantListeners";
import type { LinkParts } from "./LinkParts";

export function requestFromLinks<S extends { send: (data: string) => void }>({
	state,
	replies,
	raises,
	grants,
}: LinkParts<S>) {
	return async (
		request: BrowserRequest,
		timeoutMs: number,
		choice: BrowserChoice,
		onGrant?: OnGrant,
	): Promise<BrowserRelayReply> => {
		const link = await (request.op === "status"
			? state.findNow(choice)
			: state.find(choice));
		const browsers = state.ranked().map(({ browser }) => browser);
		const ask = askLink(
			replies,
			request,
			timeoutMs,
			browsers,
			raises.offer,
			grants,
			onGrant,
		);
		return ask(link);
	};
}
