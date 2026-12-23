import { pickTileMonitors } from "./pickTileMonitors";
import { countTiles, pickTiles } from "./pickTiles";
import { type SharedTiles, shareTiles } from "./shareTiles";
import type { Desktop, OrderedBrowser, Rect } from "./types";

type AllottedTiles = SharedTiles & { assistTile?: Rect; browserTiles: Rect[] };

export function allotTiles(
	desktop: Desktop,
	ordered: OrderedBrowser[],
	ended?: Set<string>,
): AllottedTiles {
	const areas = pickTileMonitors(
		desktop,
		ordered.map(({ window }) => window),
	);
	const { holders, gaveWay } = shareTiles(
		ordered,
		desktop.openedHwnd,
		countTiles(areas),
		ended,
	);
	const tiles = pickTiles(areas, holders.length);
	return {
		...tiles,
		holders: holders.slice(0, tiles.browserTiles.length),
		gaveWay,
	};
}
