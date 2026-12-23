import type { Desktop, DesktopWindow } from "./types";

export function pickTileMonitor(
	{ monitors, windowsFrontToBack }: Desktop,
	browsers: DesktopWindow[],
): Desktop["monitors"][number] | undefined {
	const assistMonitor =
		windowsFrontToBack.find(({ assist }) => assist)?.monitorIndex ??
		monitors.findIndex(({ primary }) => primary);
	const browsersOn = (monitor: number) =>
		browsers.filter(({ monitorIndex }) => monitorIndex === monitor).length;
	const [index = -1] = monitors
		.map((_, index) => index)
		.filter((index) => index !== assistMonitor)
		.sort((a, b) => browsersOn(b) - browsersOn(a));
	return monitors[index];
}
