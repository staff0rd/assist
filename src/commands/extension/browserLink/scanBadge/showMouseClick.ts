import type { Point } from "./pointOnGlide";
import { sharedScanBadge } from "./sharedScanBadge";

export async function showMouseClick(target: Point): Promise<void> {
	try {
		await sharedScanBadge().click(target);
	} catch {
		// why: the mouse is only a drawing, so failing to show it must not fail the click
	}
}
