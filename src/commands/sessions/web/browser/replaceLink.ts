import type { RankedLink } from "./rankLinks";

export function replaceLink<S, L extends RankedLink>(
	links: Map<S, L>,
	ws: S,
	link: L,
): void {
	for (const [other, existing] of links)
		if (existing.browser.id === link.browser.id) links.delete(other);
	links.set(ws, link);
}
