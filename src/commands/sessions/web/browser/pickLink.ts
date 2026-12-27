import { describeBrowser } from "../../../extension/browserLink/describeBrowser";
import type { BrowserChoice } from "../../../extension/browserLink/types";
import { matchesBrowser } from "./matchesBrowser";
import type { RankedLink } from "./rankLinks";
import { relayError } from "./relayError";

/** The one link a command is for. The agent profile never falls back to another browser. */
export function pickLink<L extends RankedLink>(
	ranked: L[],
	choice: BrowserChoice,
): L | undefined {
	if (typeof choice !== "string")
		return ranked.find(
			({ browser }) => browser.agentProfile === choice.agentProfile,
		);
	if (ranked.length === 0) return undefined;
	const chosen = ranked.filter((link) => matchesBrowser(link.browser, choice));
	const connected = ranked
		.map((link) => describeBrowser(link.browser))
		.join(", ");
	if (chosen.length === 0)
		throw relayError(
			`no connected browser matches "${choice}"; connected: ${connected}`,
			404,
		);
	if (chosen.length > 1)
		throw relayError(
			`more than one connected browser matches "${choice}"; pass its id instead: ${connected}`,
			409,
		);
	return chosen[0];
}
