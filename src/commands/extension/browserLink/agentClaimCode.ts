import { AGENT_CLAIM_PAGE } from "./types";

/** The one-time code in the page that `assist browser open` starts the agent profile on. */
export function agentClaimCode(url: string | undefined): string | undefined {
	if (!url || !URL.canParse(url)) return undefined;
	const { pathname, searchParams } = new URL(url);
	return pathname === AGENT_CLAIM_PAGE
		? (searchParams.get("code") ?? undefined)
		: undefined;
}
