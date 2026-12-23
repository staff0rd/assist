import { MAX_TILES, tileRects } from "./tileRects";
import type { Rect } from "./types";

const MAX_BESIDE_ASSIST = 2;

type Areas = { assistArea?: Rect; otherArea?: Rect };

export function countTiles({ assistArea, otherArea }: Areas) {
	const besideAssist = assistArea ? MAX_BESIDE_ASSIST : 0;
	return {
		all: besideAssist + (otherArea ? MAX_TILES : 0),
		beforeReuse: otherArea ? MAX_TILES : besideAssist,
	};
}

export function pickTiles(
	{ assistArea, otherArea }: Areas,
	browserCount: number,
): { assistTile?: Rect; browserTiles: Rect[] } {
	const onOther = otherArea ? tileRects(otherArea, browserCount) : [];
	const besideAssist = Math.min(
		browserCount - onOther.length,
		MAX_BESIDE_ASSIST,
	);
	if (!assistArea || besideAssist === 0) return { browserTiles: onOther };
	const [assistTile, ...rightHalf] = tileRects(assistArea, 1 + besideAssist);
	return { assistTile, browserTiles: [...onOther, ...rightHalf] };
}
