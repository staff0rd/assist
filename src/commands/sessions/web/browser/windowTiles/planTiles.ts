import { orderBrowsers } from "./orderBrowsers";
import { pickTileMonitor } from "./pickTileMonitor";
import { planMoves } from "./planMoves";
import { planRestores } from "./planRestores";
import { tileRects } from "./tileRects";
import type { Desktop, TilePlan, TrackedWindow } from "./types";
import { updateTracked } from "./updateTracked";
import { visibleBrowsers } from "./visibleBrowsers";

export function planTiles(
	desktop: Desktop,
	trackedBefore: TrackedWindow[],
): TilePlan {
	const { openedHwnd } = desktop;
	const tracked = updateTracked(desktop, trackedBefore);
	if (!openedHwnd && !tracked.some(({ agent }) => agent))
		return { moves: [], restores: planRestores(tracked), tracked: [] };

	const ordered = orderBrowsers(visibleBrowsers(desktop), tracked, openedHwnd);
	const monitor = pickTileMonitor(
		desktop,
		ordered.map(({ window }) => window),
	);
	const tiles = monitor ? tileRects(monitor.workArea, ordered.length) : [];
	const tiled = ordered.slice(0, tiles.length);
	const added = ordered
		.filter((browser) => browser.entry.agent || tiled.includes(browser))
		.map(({ entry }) => entry)
		.filter((entry) => !tracked.includes(entry));
	return {
		moves: planMoves(tiled, tiles),
		restores: [],
		raise: openedHwnd ?? undefined,
		tracked: [...tracked, ...added],
	};
}
