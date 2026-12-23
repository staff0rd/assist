import { planAssist } from "./planAssist";
import { planBrowsers } from "./planBrowsers";
import { planRestores } from "./planRestores";
import type { Desktop, Opening, TilePlan, TrackedWindow } from "./types";
import { updateTracked } from "./updateTracked";

export function planTiles(
	desktop: Desktop,
	trackedBefore: TrackedWindow[],
	opening?: Opening,
): TilePlan {
	const { openedHwnd, windowsFrontToBack } = desktop;
	const tracked = updateTracked(desktop, trackedBefore);
	if (!openedHwnd && !tracked.some(({ agent }) => agent))
		return {
			moves: [],
			restores: planRestores(tracked, windowsFrontToBack),
			tracked: [],
		};

	const browsers = planBrowsers(
		desktop,
		tracked.filter(({ assist }) => !assist),
		opening,
	);
	const assist = planAssist(
		windowsFrontToBack,
		tracked.find((entry) => entry.assist),
		browsers.assistTile,
	);
	return {
		moves: [...assist.moves, ...browsers.moves],
		restores: assist.restores,
		raise: openedHwnd ?? undefined,
		close: browsers.close,
		tracked: [...assist.tracked, ...browsers.tracked],
	};
}
