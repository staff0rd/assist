import type { BrowserIdentity } from "../../../extension/browserLink/types";
import { describeBrowser } from "../../../extension/browserLink/describeBrowser";
import { relayError } from "./relayError";

export type RankedLink = {
	browser: BrowserIdentity;
	activeAt: number;
	openedAt: number;
};

function matches(browser: BrowserIdentity, choice: string): boolean {
	const wanted = choice.trim().toLowerCase();
	return (
		browser.id.toLowerCase() === wanted ||
		describeBrowser(browser).toLowerCase().includes(wanted)
	);
}

export function rankLinks<L extends RankedLink>(
	links: L[],
	choice?: string,
): L[] {
	const ranked = [...links].sort(
		(a, b) => b.activeAt - a.activeAt || b.openedAt - a.openedAt,
	);
	if (choice === undefined) return ranked;
	const chosen = ranked.filter((link) => matches(link.browser, choice));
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
	return chosen;
}
