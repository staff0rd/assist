import { isSameRect } from "./isSameRect";
import type { Desktop, DesktopWindow, TrackedWindow } from "./types";

const SETTLING_TOLERANCE_PX = 8;

const isTheSameWindow = (tracked: TrackedWindow, window: DesktopWindow) =>
	tracked.hwnd === window.hwnd && tracked.pid === window.pid;

export function updateTracked(
	{ windowsFrontToBack }: Desktop,
	tracked: TrackedWindow[],
): TrackedWindow[] {
	return tracked.flatMap((entry) => {
		const window = windowsFrontToBack.find((w) => isTheSameWindow(entry, w));
		if (!window) return [];
		const { placedFrame } = entry;
		const moved =
			placedFrame !== undefined &&
			!window.minimized &&
			!window.outOfReach &&
			!isSameRect(placedFrame, window.visibleFrame, SETTLING_TOLERANCE_PX);
		return [moved ? { ...entry, movedByUser: true } : entry];
	});
}
