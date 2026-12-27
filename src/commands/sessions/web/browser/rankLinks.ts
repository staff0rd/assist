import type { BrowserIdentity } from "../../../extension/browserLink/types";

export type RankedLink = {
	browser: BrowserIdentity;
	activeAt: number;
	openedAt: number;
	/** When a command last ended, leaving out status checks. */
	commandEndedAt?: number;
};

/** Most recently used first, then the newest link. */
export function rankLinks<L extends RankedLink>(links: L[]): L[] {
	return [...links].sort(
		(a, b) => b.activeAt - a.activeAt || b.openedAt - a.openedAt,
	);
}
