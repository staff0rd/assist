import type {
	BrowserChoice,
	BrowserRelayReply,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { askLink } from "./askLink";
import type { OnGrant } from "./createGrantListeners";
import type { LinkParts } from "./LinkParts";
import { relayError } from "./relayError";

export function requestFromLinks<S extends { send: (data: string) => void }>({
	state,
	replies,
	raises,
	grants,
	hold,
	sessions,
}: LinkParts<S>) {
	return async (
		request: BrowserRequest,
		timeoutMs: number,
		choice: BrowserChoice,
		onGrant?: OnGrant,
		hasLeft: () => boolean = () => false,
	): Promise<BrowserRelayReply> => {
		// why: a command that gave up while it was held may have been sent again
		if ((await hold.wait(choice)) && hasLeft())
			throw relayError("the command stopped waiting", 499);
		const link = await (request.op === "status"
			? state.findNow(choice)
			: state.find(choice));
		const browsers = state.ranked().map(({ browser }) => browser);
		const owner =
			typeof choice === "string" ? undefined : { session: choice.session };
		if (owner?.session) sessions.add(owner.session);
		if (owner) raises.usedBy(owner);
		const ask = askLink(
			replies,
			owner ? { ...request, owner } : request,
			timeoutMs,
			browsers,
			raises,
			grants,
			onGrant,
		);
		return ask(link).finally(() => {
			if (request.op !== "status") link.commandEndedAt = Date.now();
		});
	};
}
