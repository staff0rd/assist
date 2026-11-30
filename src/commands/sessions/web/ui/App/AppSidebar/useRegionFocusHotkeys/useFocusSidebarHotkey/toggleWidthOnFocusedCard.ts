import type { SessionInfo } from "../../../../types";
import type { DiffPanels } from "../../../useDiffPanels/useDiffPanelState";
import { togglePreviewWidthMode } from "../../../usePreviewWidthMode";
import { isRegionFocused } from "../useToggleDiffHotkey/isRegionFocused";

export function toggleWidthOnFocusedCard(
	sessions: SessionInfo[],
	activeId: string | null,
	diffPanels: Pick<DiffPanels, "panelFor" | "togglePanelMode">,
): boolean {
	if (!activeId || !isRegionFocused("card", activeId)) return false;
	const active = sessions.find((s) => s.id === activeId);
	if (active?.pendingPrPreview || active?.pendingShow) {
		togglePreviewWidthMode(activeId);
		return true;
	}
	if (!diffPanels.panelFor(activeId)) return false;
	diffPanels.togglePanelMode(activeId);
	return true;
}
