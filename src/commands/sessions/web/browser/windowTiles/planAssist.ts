import { planMoves } from "./planMoves";
import { planRestores } from "./planRestores";
import { trackWindow } from "./trackWindow";
import type { DesktopWindow, Rect, TilePlan, TrackedWindow } from "./types";

export function planAssist(
	windows: DesktopWindow[],
	tracked: TrackedWindow | undefined,
	tile: Rect | undefined,
): TilePlan {
	const known = tracked ? [tracked] : [];
	if (!tile)
		return { moves: [], restores: planRestores(known, windows), tracked: [] };

	const window = windows.find(({ assist }) => assist);
	const staysPut =
		!window ||
		tracked?.movedByUser ||
		window.minimized ||
		window.onOtherVirtualDesktop;
	if (staysPut) return { moves: [], restores: [], tracked: known };

	const entry = tracked ?? { ...trackWindow(window, false), assist: true };
	const moves = planMoves([{ window, entry }], [tile]).map((move) => ({
		...move,
		temporary: true,
	}));
	return {
		moves,
		restores: [],
		tracked: [
			{ ...entry, placedFrame: entry.placedFrame ?? window.visibleFrame },
		],
	};
}
