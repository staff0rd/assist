import type { MouseGesture, MouseTarget } from "./createMouse";
import { sharedScanBadge } from "./sharedScanBadge";

export async function showMouse(
	target: MouseTarget,
	gesture: MouseGesture,
): Promise<void> {
	try {
		await sharedScanBadge().act(target, gesture);
	} catch {
		// why: the mouse is only a drawing, so failing to show it must not fail the action
	}
}
