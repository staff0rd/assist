import type {
	BrowserReply,
	BrowserRequest,
	WindowOwner,
} from "../../../extension/browserLink/types";
import { agentLinkFor } from "./agentLinkFor";
import type { LinkParts } from "./LinkParts";
import { pickLink } from "./pickLink";
import { relayError } from "./relayError";

type AgentMessage =
	| (BrowserRequest & { type: "request"; owner: WindowOwner })
	| { type: "adopt-windows"; code: string; windows: number };

/** Reaches the agent profile for assist's own use, past the hold on its commands. */
export function createAgentAccess<S extends { send: (data: string) => void }>(
	parts: LinkParts<S>,
) {
	const { state, replies, hold, sessions } = parts;
	return {
		link: (agentProfile: string) => agentLinkFor(parts, agentProfile),
		async ask(
			agentProfile: string,
			message: AgentMessage,
			timeoutMs: number,
		): Promise<BrowserReply> {
			const link = pickLink(state.ranked(), { agentProfile });
			if (!link) throw relayError("the agent profile is not connected", 503);
			return replies.send(link.ws, timeoutMs, (id) =>
				link.ws.send(JSON.stringify({ ...message, id })),
			);
		},
		holdCommands: hold.start,
		/** The sessions that have sent commands since this web server started. */
		sessions: (): string[] => [...sessions],
	};
}
