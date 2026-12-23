import { orderBrowsers } from "./orderBrowsers";
import { pickTileMonitors } from "./pickTileMonitors";
import { pickTiles } from "./pickTiles";
import { planAssist } from "./planAssist";
import { planMoves } from "./planMoves";
import { planRestores } from "./planRestores";
import type { Desktop, TilePlan, TrackedWindow } from "./types";
import { updateTracked } from "./updateTracked";
import { visibleBrowsers } from "./visibleBrowsers";

export function planTiles(
	desktop: Desktop,
	trackedBefore: TrackedWindow[],
): TilePlan {
	const { openedHwnd, windowsFrontToBack } = desktop;
	const tracked = updateTracked(desktop, trackedBefore);
	if (!openedHwnd && !tracked.some(({ agent }) => agent))
		return {
			moves: [],
			restores: planRestores(tracked, windowsFrontToBack),
			tracked: [],
		};

	const trackedBrowsers = tracked.filter(({ assist }) => !assist);
	const ordered = orderBrowsers(
		visibleBrowsers(desktop),
		trackedBrowsers,
		openedHwnd,
	);
	const { assistTile, browserTiles } = pickTiles(
		pickTileMonitors(
			desktop,
			ordered.map(({ window }) => window),
		),
		ordered.length,
	);
	const assist = planAssist(
		windowsFrontToBack,
		tracked.find((entry) => entry.assist),
		assistTile,
	);
	const tiled = ordered.slice(0, browserTiles.length);
	const added = ordered
		.filter((browser) => browser.entry.agent || tiled.includes(browser))
		.map(({ entry }) => entry)
		.filter((entry) => !trackedBrowsers.includes(entry));
	return {
		moves: [...assist.moves, ...planMoves(tiled, browserTiles)],
		restores: assist.restores,
		raise: openedHwnd ?? undefined,
		tracked: [...assist.tracked, ...trackedBrowsers, ...added],
	};
}
