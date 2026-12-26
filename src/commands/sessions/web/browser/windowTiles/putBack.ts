import { planRestores } from "./planRestores";
import type { DesktopWindow, TilePlan, TrackedWindow } from "./types";

/** Restores what can be moved, and keeps track of the rest until it can be. */
export function putBack(
	tracked: TrackedWindow[],
	windows: DesktopWindow[],
): TilePlan {
	const outOfReach = new Set(
		windows.filter((window) => window.outOfReach).map(({ hwnd }) => hwnd),
	);
	const restores = planRestores(tracked, windows);
	const waiting = new Set(
		restores.map(({ hwnd }) => hwnd).filter((hwnd) => outOfReach.has(hwnd)),
	);
	return {
		moves: [],
		restores: restores.filter(({ hwnd }) => !waiting.has(hwnd)),
		tracked: tracked.filter(({ hwnd }) => waiting.has(hwnd)),
	};
}
