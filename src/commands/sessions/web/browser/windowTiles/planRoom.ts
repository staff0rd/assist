import { assistHalf } from "./assistHalf";
import { isShowing } from "./isShowing";
import { planAssistAgain } from "./planAssistAgain";
import type { Desktop, TilePlan, TrackedWindow } from "./types";
import { updateTracked } from "./updateTracked";

/** Moves only assist, off the agent windows on its monitor: the owner's, or any when it has none. */
export function planRoom(
	desktop: Desktop,
	tracked: TrackedWindow[],
	owner: string | undefined,
): TilePlan {
	const { windowsFrontToBack } = desktop;
	const agents = tracked.filter(({ agent }) => agent);
	const own = agents.filter((entry) => entry.owner === owner);
	const asking = own.length ? own : agents;
	const assist = windowsFrontToBack.find((window) => window.assist);
	const sharesMonitor = windowsFrontToBack.some(
		(window) =>
			window.monitorIndex === assist?.monitorIndex &&
			isShowing(window) &&
			asking.some(({ hwnd }) => hwnd === window.hwnd),
	);
	if (!assist || !sharesMonitor) return { moves: [], restores: [], tracked };
	const trackedAssist = updateTracked(desktop, tracked, true).find(
		(entry) => entry.assist,
	);
	const plan = planAssistAgain(
		windowsFrontToBack,
		trackedAssist,
		assistHalf(desktop, assist),
		true,
	);
	return {
		...plan,
		tracked: [...plan.tracked, ...tracked.filter((entry) => !entry.assist)],
	};
}
