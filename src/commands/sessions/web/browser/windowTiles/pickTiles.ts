import { tileRects } from "./tileRects";
import type { Rect } from "./types";

const MAX_BESIDE_ASSIST = 2;

export function pickTiles(
	{ assistArea, otherArea }: { assistArea?: Rect; otherArea?: Rect },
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
