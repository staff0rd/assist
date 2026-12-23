import { isSameRect } from "./isSameRect";
import { isShowing } from "./isShowing";
import type { DesktopWindow, OrderedBrowser, TrackedWindow } from "./types";

const SAME_TILE_TOLERANCE_PX = 8;

/** The agent windows stacked in the same tile as this one, which move with it. */
export function windowsBehind(
	{ entry: front }: OrderedBrowser,
	tracked: TrackedWindow[],
	windows: DesktopWindow[],
): OrderedBrowser[] {
	const { placedFrame } = front;
	if (!placedFrame) return [];
	return tracked.flatMap((entry) => {
		const isBehind =
			entry.hwnd !== front.hwnd &&
			entry.agent &&
			!entry.movedByUser &&
			entry.placedFrame !== undefined &&
			isSameRect(entry.placedFrame, placedFrame, SAME_TILE_TOLERANCE_PX);
		const window = windows.find(({ hwnd }) => hwnd === entry.hwnd);
		return isBehind && window && isShowing(window) ? [{ window, entry }] : [];
	});
}
