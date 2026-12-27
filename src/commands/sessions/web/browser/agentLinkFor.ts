import type { BrowserIdentity } from "../../../extension/browserLink/types";
import { describeOpenRequest } from "./describeOpenRequest";
import type { LinkParts } from "./LinkParts";
import { pickLink } from "./pickLink";

export type AgentLink = {
	browser: BrowserIdentity;
	version: string;
	connectedAt: number;
	/** When a command last ended, leaving out status checks. */
	commandEndedAt?: number;
	/** What must happen before no command or request is open in it. */
	openRequest?: string;
};

/** How the agent profile stands, if it is connected. */
export function agentLinkFor<S>(
	{ state, replies, grants }: LinkParts<S>,
	agentProfile: string,
): AgentLink | undefined {
	const link = pickLink(state.ranked(), { agentProfile });
	if (!link) return undefined;
	const open = replies.openOn(link.ws).map(({ id, owner }) => ({
		owner,
		wants: grants.waitingOn(id)?.wants,
	}));
	return {
		browser: link.browser,
		version: link.version,
		connectedAt: link.openedAt,
		commandEndedAt: link.commandEndedAt,
		openRequest: describeOpenRequest(open),
	};
}
