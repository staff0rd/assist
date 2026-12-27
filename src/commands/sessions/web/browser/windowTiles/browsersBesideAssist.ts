import { assistHalf } from "./assistHalf";
import type { Desktop, DesktopWindow, TrackedWindow } from "./types";
import { visibleBrowsers } from "./visibleBrowsers";

/** The visible browsers, and the tracked ones that only a widened assist window hides. */
export function browsersBesideAssist(
	desktop: Desktop,
	tracked: TrackedWindow[],
): DesktopWindow[] {
	const visible = visibleBrowsers(desktop);
	const shown = visibleBrowsers({
		...desktop,
		windowsFrontToBack: desktop.windowsFrontToBack.map((window) => {
			const half = window.assist ? assistHalf(desktop, window) : undefined;
			return half ? { ...window, visibleFrame: half } : window;
		}),
	});
	return desktop.windowsFrontToBack.filter(
		(window) =>
			visible.includes(window) ||
			(shown.includes(window) &&
				tracked.some(({ hwnd }) => hwnd === window.hwnd)),
	);
}
