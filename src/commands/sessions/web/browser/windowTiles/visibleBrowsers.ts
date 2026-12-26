import { isCovered } from "./isCovered";
import { isShowing } from "./isShowing";
import type { Desktop, DesktopWindow } from "./types";

const BROWSER_PROCESSES = new Set([
	"arc",
	"brave",
	"chrome",
	"chromium",
	"firefox",
	"floorp",
	"librewolf",
	"msedge",
	"opera",
	"safari",
	"vivaldi",
	"waterfox",
	"zen",
]);

const isBrowser = (window: DesktopWindow) =>
	BROWSER_PROCESSES.has(window.process) &&
	isShowing(window) &&
	!window.topmost &&
	!window.owned;

export function visibleBrowsers({
	windowsFrontToBack,
	openedHwnd,
}: Desktop): DesktopWindow[] {
	return windowsFrontToBack.filter((window, index) => {
		if (window.hwnd === openedHwnd) return true;
		if (!isBrowser(window)) return false;
		const inFront = windowsFrontToBack
			.slice(0, index)
			.filter((front) => front.hwnd !== openedHwnd && isShowing(front));
		return !isCovered(
			window.visibleFrame,
			inFront.map(({ visibleFrame }) => visibleFrame),
		);
	});
}
