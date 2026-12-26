import type { Rect } from "../types";

function sharedArea(a: Rect, b: Rect): number {
	const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
	const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
	return Math.max(width, 0) * Math.max(height, 0);
}

/** The screen that shows most of a window. */
export function indexOfScreen(screens: Rect[], bounds: Rect): number {
	const areas = screens.map((screen) => sharedArea(screen, bounds));
	return areas.indexOf(Math.max(...areas));
}
