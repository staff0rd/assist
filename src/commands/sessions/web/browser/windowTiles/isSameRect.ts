import type { Rect } from "./types";

export function isSameRect(a: Rect, b: Rect, tolerance = 0): boolean {
	return (["x", "y", "width", "height"] as const).every(
		(side) => Math.abs(a[side] - b[side]) <= tolerance,
	);
}
