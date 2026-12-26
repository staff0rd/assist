import type { DesktopWindow, Rect } from "../types";
import { browserProcess } from "./browserProcess";
import { indexOfScreen } from "./indexOfScreen";
import type { MacWindow } from "./MacDesktop";

const EXTENSION_POPUP_TITLE = /^Extension: \(/;

export function toWindow(
	{ id, pid, bundleId, onScreen, bounds, details }: MacWindow,
	screens: Rect[],
	assistId: number | undefined,
): DesktopWindow {
	const minimized = details?.minimized ?? false;
	const outOfReach =
		(!onScreen && !minimized) || (details?.fullScreen ?? false);
	return {
		hwnd: String(id),
		pid,
		process: details?.standard === false ? "" : browserProcess(bundleId),
		assist: id === assistId,
		monitorIndex: indexOfScreen(screens, bounds),
		onOtherVirtualDesktop: outOfReach,
		outOfReach,
		minimized,
		maximized: false,
		topmost: false,
		overlay: false,
		owned: EXTENSION_POPUP_TITLE.test(details?.title ?? ""),
		visibleFrame: bounds,
		outer: bounds,
		unmaximizedOuter: bounds,
	};
}
