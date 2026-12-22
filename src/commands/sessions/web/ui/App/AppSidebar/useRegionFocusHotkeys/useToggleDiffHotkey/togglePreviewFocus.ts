import { focusRegion } from "../../../focusRegion";
import { sessionRegion } from "../../../sessionRegion";
import { panelKey } from "../../../SplitPanel/panelKey";
import { raisePanel } from "../../../SplitPanel/raisePanel";
import { isRegionFocused } from "./isRegionFocused";

export function togglePreviewFocus(
	id: string,
	showSessions: () => void,
	ringColor: string,
): void {
	if (isRegionFocused("preview", id)) {
		focusRegion(sessionRegion("terminal", id), ringColor);
		return;
	}
	showSessions();
	raisePanel(panelKey("preview", id));
	focusRegion(sessionRegion("preview", id), ringColor);
}
