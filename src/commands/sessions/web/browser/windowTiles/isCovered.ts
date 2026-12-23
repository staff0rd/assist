import type { Rect } from "./types";

const SLIVER_PX = 8;

function partsOutside(rect: Rect, cover: Rect): Rect[] {
	const right = rect.x + rect.width;
	const bottom = rect.y + rect.height;
	const innerLeft = Math.max(rect.x, cover.x);
	const innerTop = Math.max(rect.y, cover.y);
	const innerRight = Math.min(right, cover.x + cover.width);
	const innerBottom = Math.min(bottom, cover.y + cover.height);
	if (innerLeft >= innerRight || innerTop >= innerBottom) return [rect];
	const middle = { y: innerTop, height: innerBottom - innerTop };
	return [
		{ ...rect, height: innerTop - rect.y },
		{ ...rect, y: innerBottom, height: bottom - innerBottom },
		{ ...middle, x: rect.x, width: innerLeft - rect.x },
		{ ...middle, x: innerRight, width: right - innerRight },
	].filter(({ width, height }) => width > SLIVER_PX && height > SLIVER_PX);
}

export const isCovered = (rect: Rect, covers: Rect[]): boolean =>
	covers.reduce(
		(showing, cover) => showing.flatMap((part) => partsOutside(part, cover)),
		[rect],
	).length === 0;
