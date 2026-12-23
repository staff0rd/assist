import type { OrderedBrowser, TrackedWindow } from "./types";

/** Adds the browsers that are new, leaving out the user's when they got no tile. */
export function trackBrowsers(
	tracked: TrackedWindow[],
	ordered: OrderedBrowser[],
	tiled: OrderedBrowser[],
): TrackedWindow[] {
	const added = ordered
		.filter((browser) => browser.entry.agent || tiled.includes(browser))
		.map(({ entry }) => entry)
		.filter((entry) => !tracked.includes(entry));
	return [...tracked, ...added];
}
