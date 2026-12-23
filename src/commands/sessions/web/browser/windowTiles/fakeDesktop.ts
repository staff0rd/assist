import type { Desktop, DesktopWindow, Rect } from "./types";

export const rect = (
	x: number,
	y: number,
	width: number,
	height: number,
): Rect => ({ x, y, width, height });

export const assistArea = rect(0, 0, 3840, 2088);
export const otherArea = rect(3840, 0, 3840, 2088);

export function fakeWindow(
	hwnd: string,
	overrides: Partial<DesktopWindow> = {},
): DesktopWindow {
	const visibleFrame = overrides.visibleFrame ?? rect(4200, 200, 1200, 900);
	return {
		hwnd,
		pid: 1,
		process: "firefox",
		assist: false,
		monitorIndex: 1,
		onOtherVirtualDesktop: false,
		minimized: false,
		maximized: false,
		topmost: false,
		overlay: false,
		owned: false,
		outer: visibleFrame,
		unmaximizedOuter: visibleFrame,
		...overrides,
		visibleFrame,
	};
}

export const assistWindow = fakeWindow("assist", {
	process: "",
	assist: true,
	monitorIndex: 0,
	maximized: true,
	visibleFrame: assistArea,
});

export const userBrowser = fakeWindow("user", {
	pid: 7,
	maximized: true,
	visibleFrame: otherArea,
	outer: rect(3829, -11, 3862, 2110),
	unmaximizedOuter: rect(3900, 100, 1900, 1500),
});

export const agentWindow = (hwnd: string, visibleFrame?: Rect) =>
	fakeWindow(hwnd, { pid: 9, visibleFrame });

export const fakeDesktop = (
	windowsFrontToBack: DesktopWindow[],
	openedHwnd: string | null = null,
	monitorCount = 2,
): Desktop => ({
	monitors: [
		{ primary: true, workArea: assistArea },
		{ primary: false, workArea: otherArea },
	].slice(0, monitorCount),
	windowsFrontToBack,
	openedHwnd,
});
