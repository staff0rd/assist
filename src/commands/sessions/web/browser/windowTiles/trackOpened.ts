import type { SharedTiles } from "./shareTiles";
import type { Opening, TrackedWindow } from "./types";

/** Keeps the opened window next to the one whose tile it took, so whichever is in front keeps that tile. */
export function trackOpened(
	tracked: TrackedWindow[],
	openedHwnd: string | null,
	gaveWay: SharedTiles["gaveWay"],
	opening: Opening | undefined,
): TrackedWindow[] {
	const isOpened = ({ hwnd }: TrackedWindow) => hwnd === openedHwnd;
	const withOwner = tracked.map((entry) =>
		opening && isOpened(entry)
			? { ...entry, owner: opening.owner, usedAt: opening.at }
			: entry,
	);
	const opened = withOwner.find(isOpened);
	if (!opened || !gaveWay) return withOwner;
	const { browser, closes } = gaveWay;
	return withOwner.flatMap((entry) => {
		if (entry === opened) return [];
		if (entry.hwnd !== browser.window.hwnd) return [entry];
		return closes ? [opened] : [entry, opened];
	});
}
