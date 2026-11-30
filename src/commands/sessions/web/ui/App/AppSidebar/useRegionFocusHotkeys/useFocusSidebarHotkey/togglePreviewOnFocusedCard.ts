import type { SessionInfo } from "../../../../types";
import { togglePreviewWidthMode } from "../../../usePreviewWidthMode";
import { isRegionFocused } from "../useToggleDiffHotkey/isRegionFocused";

export function togglePreviewOnFocusedCard(
	sessions: SessionInfo[],
	activeId: string | null,
): boolean {
	if (!activeId || !isRegionFocused("card", activeId)) return false;
	const active = sessions.find((s) => s.id === activeId);
	if (!active?.pendingPrPreview && !active?.pendingShow) return false;
	togglePreviewWidthMode(activeId);
	return true;
}
