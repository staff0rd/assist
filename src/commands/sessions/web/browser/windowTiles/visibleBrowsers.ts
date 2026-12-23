import type { Desktop, DesktopWindow, Rect } from "./types";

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
	"vivaldi",
	"waterfox",
	"zen",
]);

const contains = (outer: Rect, inner: Rect) =>
	outer.x <= inner.x &&
	outer.y <= inner.y &&
	outer.x + outer.width >= inner.x + inner.width &&
	outer.y + outer.height >= inner.y + inner.height;

const isShowing = (window: DesktopWindow) =>
	!window.minimized && !window.onOtherVirtualDesktop && !window.overlay;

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
		return !windowsFrontToBack
			.slice(0, index)
			.some(
				(front) =>
					front.hwnd !== openedHwnd &&
					isShowing(front) &&
					contains(front.visibleFrame, window.visibleFrame),
			);
	});
}
