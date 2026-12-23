import {
	agentWindow,
	assistWindow,
	fakeDesktop,
	userBrowser,
} from "./fakeDesktop";
import { planTiles } from "./planTiles";
import type { DesktopWindow, Rect, TilePlan, TrackedWindow } from "./types";

export const targets = ({ moves }: TilePlan) =>
	Object.fromEntries(moves.map(({ hwnd, to }) => [hwnd, to]));

export function carriedOut(
	plan: TilePlan,
	windows: DesktopWindow[],
): { windows: DesktopWindow[]; tracked: TrackedWindow[] } {
	const moved = targets(plan);
	const open = windows.filter(({ hwnd }) => hwnd !== plan.close);
	const after = open.map((window) => {
		const to = moved[window.hwnd];
		return to
			? { ...window, maximized: false, visibleFrame: to, outer: to }
			: window;
	});
	const frameOf = (hwnd: string) =>
		after.find((window) => window.hwnd === hwnd)?.visibleFrame;
	return {
		windows: after,
		tracked: plan.tracked.map((entry) => ({
			...entry,
			placedFrame: frameOf(entry.hwnd),
		})),
	};
}

export function openAgents(
	count: number,
	{ startWith = [assistWindow, userBrowser], monitors = 2 } = {},
) {
	let windows: DesktopWindow[] = startWith;
	let tracked: TrackedWindow[] = [];
	let plan: TilePlan | undefined;
	for (let n = 1; n <= count; n++) {
		windows = [agentWindow(`agent${n}`), ...windows];
		plan = planTiles(fakeDesktop(windows, `agent${n}`, monitors), tracked, {
			owner: `session${n}`,
			at: n,
			ended: new Set(),
		});
		({ windows, tracked } = carriedOut(plan, windows));
	}
	const frames = Object.fromEntries(
		windows.map(({ hwnd, visibleFrame }) => [hwnd, visibleFrame]),
	);
	return { windows, tracked, frames, plan: plan as TilePlan };
}

export const without = (windows: DesktopWindow[], hwnd: string) =>
	windows.filter((window) => window.hwnd !== hwnd);

export const withFrame = (
	windows: DesktopWindow[],
	hwnd: string,
	visibleFrame: Rect,
) => windows.map((w) => (w.hwnd === hwnd ? { ...w, visibleFrame } : w));
