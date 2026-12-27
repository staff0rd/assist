import type { BrowserIdentity } from "../../../extension/browserLink/types";
import type { LinkParts } from "./LinkParts";

/** The connected browsers, and one that assist is restarting, as its commands are held until it is back. */
export function reachableBrowsers<S>({
	state,
	hold,
}: Pick<LinkParts<S>, "state" | "hold">): BrowserIdentity[] {
	const linked = state.ranked().map((link) => link.browser);
	const held = hold.browser();
	return held && !linked.some(({ id }) => id === held.id)
		? [...linked, held]
		: linked;
}
