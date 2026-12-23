import type { Rect } from "./types";

export const MAX_TILES = 4;

export function tileRects(area: Rect, count: number): Rect[] {
	const leftWidth = Math.floor(area.width / 2);
	const topHeight = Math.floor(area.height / 2);
	const left = { x: area.x, width: leftWidth };
	const right = { x: area.x + leftWidth, width: area.width - leftWidth };
	const full = { y: area.y, height: area.height };
	const top = { y: area.y, height: topHeight };
	const bottom = { y: area.y + topHeight, height: area.height - topHeight };
	const layouts: Rect[][] = [
		[],
		[area],
		[
			{ ...left, ...full },
			{ ...right, ...full },
		],
		[
			{ ...left, ...full },
			{ ...right, ...top },
			{ ...right, ...bottom },
		],
		[
			{ ...left, ...top },
			{ ...right, ...top },
			{ ...left, ...bottom },
			{ ...right, ...bottom },
		],
	];
	return layouts[Math.min(count, MAX_TILES)] ?? [];
}
