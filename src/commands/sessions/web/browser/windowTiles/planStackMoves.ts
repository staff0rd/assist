import { planMoves } from "./planMoves";
import type { SharedTiles } from "./shareTiles";
import type { OrderedBrowser, Placement, Rect } from "./types";

/** Moves each tile's holder, and the windows stacked behind it, into the tile. */
export function planStackMoves(
	{ holders, gaveWay }: SharedTiles,
	tiles: Rect[],
	{
		openedHwnd,
		behind,
	}: {
		openedHwnd: string | null;
		behind: (browser: OrderedBrowser) => OrderedBrowser[];
	},
): Placement["moves"] {
	return holders.flatMap((holder, index) => {
		const tile = tiles[index];
		if (!tile) return [];
		const tookOver = gaveWay && holder.window.hwnd === openedHwnd;
		const settled = tookOver ? gaveWay.browser : holder;
		const stack = [...new Set([holder, settled]), ...behind(settled)].filter(
			(browser) => !gaveWay?.closes || browser !== gaveWay.browser,
		);
		return planMoves(
			stack,
			stack.map(() => tile),
		);
	});
}
