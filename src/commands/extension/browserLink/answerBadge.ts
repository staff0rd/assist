import { afterRepaint } from "./scanBadge/afterRepaint";
import { concealScanBadge } from "./scanBadge/concealScanBadge";
import { showScanBadge } from "./scanBadge/showScanBadge";
import type { BadgeAction } from "./types";

export async function answerBadge(
	action: BadgeAction,
	doing?: string,
	fileName?: string,
): Promise<true> {
	if (action === "show" || action === "act")
		showScanBadge({ doing, fileName, acting: action === "act" })();
	else concealScanBadge(action === "conceal");
	// why: captureTab grabs the composited frame, so the hidden badge must reach the screen first
	if (action === "conceal") await afterRepaint();
	return true;
}
