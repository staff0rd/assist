import type { createAgentClaims } from "./createAgentClaims";
import type { createGrantListeners } from "./createGrantListeners";
import type { createLinkState } from "./createLinkState";
import type { createPendingReplies } from "./createPendingReplies";
import type { createWindowRaises } from "./createWindowRaises";

/** What one web server keeps about its browser links. */
export type LinkParts<S> = {
	state: ReturnType<typeof createLinkState<S>>;
	replies: ReturnType<typeof createPendingReplies<S>>;
	raises: ReturnType<typeof createWindowRaises>;
	claims: ReturnType<typeof createAgentClaims>;
	grants: ReturnType<typeof createGrantListeners>;
};
