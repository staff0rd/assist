import { isSameRect } from "./isSameRect";
import type { DesktopWindow, Placement, TrackedWindow } from "./types";

export function planRestores(
	tracked: TrackedWindow[],
	windows: DesktopWindow[],
): Placement["restores"] {
	const isAlreadyThere = ({ hwnd, earlier }: TrackedWindow) =>
		windows.some(
			(window) =>
				window.hwnd === hwnd &&
				window.maximized === earlier.maximized &&
				isSameRect(window.outer, earlier.outer),
		);
	return tracked
		.filter(
			(entry) => !entry.agent && !entry.movedByUser && !isAlreadyThere(entry),
		)
		.map(({ hwnd, earlier }) => ({ hwnd, ...earlier }));
}
