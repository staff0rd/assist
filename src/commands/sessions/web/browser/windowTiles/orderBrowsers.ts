import { trackWindow } from "./trackWindow";
import type { DesktopWindow, OrderedBrowser, TrackedWindow } from "./types";

export function orderBrowsers(
	browsers: DesktopWindow[],
	tracked: TrackedWindow[],
	openedHwnd: string | null,
): OrderedBrowser[] {
	const opened = browsers.find(({ hwnd }) => hwnd === openedHwnd);
	const agentPids = new Set(
		tracked.filter(({ agent }) => agent).map(({ pid }) => pid),
	);
	if (opened) agentPids.add(opened.pid);
	const isTracked = ({ hwnd }: DesktopWindow) =>
		tracked.some((entry) => entry.hwnd === hwnd);
	const known = tracked.flatMap((entry) => {
		const window = browsers.find(({ hwnd }) => hwnd === entry.hwnd);
		return window && !entry.movedByUser ? [{ window, entry }] : [];
	});
	const added = browsers
		.filter((window) => !isTracked(window))
		.sort((a, b) => Number(a === opened) - Number(b === opened))
		.map((window) => ({
			window,
			entry: trackWindow(window, agentPids.has(window.pid)),
		}));
	return [...known, ...added].sort(
		(a, b) => Number(a.entry.agent) - Number(b.entry.agent),
	);
}
