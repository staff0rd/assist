import type { DesktopWindow, Rect } from "../types";
import { browserProcess } from "./browserProcess";
import { indexOfScreen } from "./indexOfScreen";
import type { MacWindow } from "./MacDesktop";

const ASSIST_COMMAND = /\/project-switch webview /;
const EXTENSION_POPUP_TITLE = /^Extension: \(/;

export function toWindow(
	{ id, pid, bundleId, command = "", onScreen, bounds, details }: MacWindow,
	screens: Rect[],
): DesktopWindow {
	const minimized = details?.minimized ?? false;
	return {
		hwnd: String(id),
		pid,
		process: details?.standard === false ? "" : browserProcess(bundleId),
		assist: (onScreen || minimized) && ASSIST_COMMAND.test(command),
		monitorIndex: indexOfScreen(screens, bounds),
		onOtherVirtualDesktop:
			(!onScreen && !minimized) || (details?.fullScreen ?? false),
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
