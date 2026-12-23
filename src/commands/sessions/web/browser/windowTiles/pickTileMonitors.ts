import type { Desktop, DesktopWindow, Rect } from "./types";

export function pickTileMonitors(
	{ monitors, windowsFrontToBack }: Desktop,
	browsers: DesktopWindow[],
): { assistArea?: Rect; otherArea?: Rect } {
	const assistMonitor =
		windowsFrontToBack.find(({ assist }) => assist)?.monitorIndex ??
		monitors.findIndex(({ primary }) => primary);
	const browsersOn = (monitor: number) =>
		browsers.filter(({ monitorIndex }) => monitorIndex === monitor).length;
	const [otherMonitor = -1] = monitors
		.map((_, index) => index)
		.filter((index) => index !== assistMonitor)
		.sort((a, b) => browsersOn(b) - browsersOn(a));
	return {
		assistArea: monitors[assistMonitor]?.workArea,
		otherArea: monitors[otherMonitor]?.workArea,
	};
}
