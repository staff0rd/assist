import type { Point } from "./scanBadge/pointOnGlide";

type FirefoxWindow = { mozInnerScreenX?: number; mozInnerScreenY?: number };

export function screenOrigin(page: Window | null): Point | undefined {
	const { mozInnerScreenX: x, mozInnerScreenY: y } = (page ??
		{}) as FirefoxWindow;
	return x === undefined || y === undefined ? undefined : { x, y };
}
