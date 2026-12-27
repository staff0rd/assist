import { browsersBesideAssist } from "./browsersBesideAssist";
import { planAssist } from "./planAssist";
import { planAssistAgain } from "./planAssistAgain";
import { planBrowsers } from "./planBrowsers";
import { putBack } from "./putBack";
import type { Desktop, Opening, TilePlan, TrackedWindow } from "./types";
import { updateTracked } from "./updateTracked";
import { visibleBrowsers } from "./visibleBrowsers";

export function planTiles(
	desktop: Desktop,
	trackedBefore: TrackedWindow[],
	opening?: Opening,
	makesRoomAgain = false,
): TilePlan {
	const { openedHwnd, windowsFrontToBack } = desktop;
	const tracked = updateTracked(desktop, trackedBefore, makesRoomAgain);
	if (!openedHwnd && !tracked.some(({ agent }) => agent))
		return putBack(
			makesRoomAgain
				? tracked.map((entry) =>
						entry.assist ? { ...entry, movedByUser: undefined } : entry,
					)
				: tracked,
			windowsFrontToBack,
		);

	const trackedAssist = tracked.find((entry) => entry.assist);
	const trackedBrowsers = tracked.filter(({ assist }) => !assist);
	const browsers = planBrowsers(
		desktop,
		makesRoomAgain && trackedAssist
			? browsersBesideAssist(desktop, trackedBrowsers)
			: visibleBrowsers(desktop),
		trackedBrowsers,
		opening,
	);
	const { assistTile } = browsers;
	const assist = makesRoomAgain
		? planAssistAgain(
				windowsFrontToBack,
				trackedAssist,
				assistTile,
				openedHwnd !== null,
			)
		: planAssist(windowsFrontToBack, trackedAssist, assistTile);
	return {
		moves: [...assist.moves, ...browsers.moves],
		restores: assist.restores,
		raise: openedHwnd ?? undefined,
		close: browsers.close,
		tracked: [...assist.tracked, ...browsers.tracked],
	};
}
