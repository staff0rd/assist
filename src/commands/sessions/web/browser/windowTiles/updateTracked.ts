import { isSameRect } from "./isSameRect";
import type { Desktop, DesktopWindow, TrackedWindow } from "./types";

const SETTLING_TOLERANCE_PX = 8;

const isTheSameWindow = (tracked: TrackedWindow, window: DesktopWindow) =>
	tracked.hwnd === window.hwnd && tracked.pid === window.pid;

/** Drops closed windows and notes which ones the user moved. With `makesRoomAgain`, assist counts as moved only while it is off its tile. */
export function updateTracked(
	{ windowsFrontToBack }: Desktop,
	tracked: TrackedWindow[],
	makesRoomAgain = false,
): TrackedWindow[] {
	return tracked.flatMap((entry) => {
		const window = windowsFrontToBack.find((w) => isTheSameWindow(entry, w));
		if (!window) return [];
		const { placedFrame } = entry;
		if (!placedFrame || window.minimized || window.outOfReach) return [entry];
		if (!isSameRect(placedFrame, window.visibleFrame, SETTLING_TOLERANCE_PX))
			return [{ ...entry, movedByUser: true }];
		return makesRoomAgain && entry.assist
			? [{ ...entry, movedByUser: undefined }]
			: [entry];
	});
}
