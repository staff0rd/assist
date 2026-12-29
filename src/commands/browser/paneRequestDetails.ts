import type { RelayedAsk } from "../extension/browserLink/types";
import type { BrowserRequestDetails } from "../sessions/shared/browserRequestSchema";
import { paneBrowserName } from "./paneBrowserName";

export type PanePrompt = {
	/** The relay request that waits on the prompt. */
	id: string;
	promptId: string;
	wants: string;
	doing?: string;
	/** The whole script, when the prompt asks to run one. */
	script?: string;
	/** The 1Password item for a sign-in to offer first. */
	item?: string;
	ask: RelayedAsk;
};

function allowInFor({
	remote,
	outdated,
}: RelayedAsk): BrowserRequestDetails["allowIn"] {
	if (outdated) return "outdated";
	return remote ? "pane" : "firefox";
}

export function paneRequestDetails({
	id,
	promptId,
	wants,
	doing,
	script,
	item,
	ask,
}: PanePrompt): BrowserRequestDetails {
	return {
		prompt: promptId,
		wants,
		domain: ask.domain,
		doing,
		tab: ask.tab,
		browser: paneBrowserName(ask.browser),
		script,
		allowIn: allowInFor(ask),
		...(ask.signin && { signin: { request: id, ...ask.signin, item } }),
	};
}
