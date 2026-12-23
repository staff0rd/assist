import type { AgentProfileMessage } from "../../../extension/browserLink/types";
import type { createAgentClaims } from "./createAgentClaims";
import type { LinkHello } from "./linkFromHello";

/** Marks a browser that says hello with a valid claim as the agent's, and tells it to remember that. */
export function acceptAgentClaim(
	claims: ReturnType<typeof createAgentClaims>,
	ws: { send: (data: string) => void },
	hello: LinkHello,
): LinkHello {
	const { browser, claim } = hello;
	const profile = browser && claim ? claims.redeem(claim) : undefined;
	if (!browser || !profile) return hello;
	const message: AgentProfileMessage = { type: "agent", profile };
	ws.send(JSON.stringify(message));
	return { ...hello, browser: { ...browser, agentProfile: profile } };
}
