import { planAssist } from "./planAssist";
import type { DesktopWindow, Rect, TilePlan, TrackedWindow } from "./types";

/** Like `planAssist`, but an assist window the user moved makes room again when `needsRoom`, and will go back to where they had it. */
export function planAssistAgain(
	windows: DesktopWindow[],
	tracked: TrackedWindow | undefined,
	tile: Rect | undefined,
	needsRoom: boolean,
): TilePlan {
	if (!tracked?.movedByUser) return planAssist(windows, tracked, tile);
	if (needsRoom && tile) {
		const again = planAssist(windows, undefined, tile);
		if (again.tracked.length) return again;
	}
	return { moves: [], restores: [], tracked: [tracked] };
}
