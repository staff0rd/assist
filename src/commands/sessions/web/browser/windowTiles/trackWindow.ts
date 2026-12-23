import type { DesktopWindow, TrackedWindow } from "./types";

export const trackWindow = (
	window: DesktopWindow,
	agent: boolean,
): TrackedWindow => ({
	hwnd: window.hwnd,
	pid: window.pid,
	agent,
	earlier: {
		outer: window.outer,
		unmaximizedOuter: window.unmaximizedOuter,
		maximized: window.maximized,
	},
});
