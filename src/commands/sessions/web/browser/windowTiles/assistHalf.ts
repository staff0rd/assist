import { tileRects } from "./tileRects";
import type { Desktop, DesktopWindow, Rect } from "./types";

/** The half of its monitor that assist keeps when it makes room. */
export function assistHalf(
	{ monitors }: Desktop,
	assist: DesktopWindow,
): Rect | undefined {
	const area = monitors[assist.monitorIndex]?.workArea;
	return area && tileRects(area, 2)[0];
}
