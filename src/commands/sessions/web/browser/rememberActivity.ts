import type { RankedLink } from "./rankLinks";

export function rememberActivity(
	activeAtById: Map<string, number>,
	link: RankedLink,
	activeAt = link.activeAt,
): void {
	link.activeAt = Math.max(activeAt, activeAtById.get(link.browser.id) ?? 0);
	activeAtById.set(link.browser.id, link.activeAt);
}
