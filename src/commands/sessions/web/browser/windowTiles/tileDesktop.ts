import { planTiles } from "./planTiles";
import type { Desktop, WindowTilerParts } from "./types";

export async function tileDesktop(
	desktop: Desktop,
	{ placeWindows, tracked }: Pick<WindowTilerParts, "placeWindows" | "tracked">,
): Promise<void> {
	const startedAt = Date.now();
	const trackedBefore = tracked.load();
	const plan = planTiles(desktop, trackedBefore);
	const { tracked: planned, ...placement } = plan;
	const { moves, restores } = placement;
	const moving = new Set(moves.map(({ hwnd }) => hwnd));
	const restoring = new Set(restores.map(({ hwnd }) => hwnd));
	const beforePlacing = [
		...trackedBefore.filter(({ hwnd }) => restoring.has(hwnd)),
		...planned,
	].map((entry) =>
		moving.has(entry.hwnd) || restoring.has(entry.hwnd)
			? { ...entry, placedFrame: undefined }
			: entry,
	);
	if (planned.length) tracked.save(beforePlacing);

	const placed = await placeWindows(placement);
	const frames = new Map(
		placed.map(({ hwnd, visibleFrame }) => [hwnd, visibleFrame]),
	);
	tracked.save(
		planned.map((entry) => ({
			...entry,
			placedFrame: frames.get(entry.hwnd) ?? entry.placedFrame,
		})),
	);
	for (const { hwnd } of placed.filter(({ ok }) => !ok))
		console.log(`browser link: Windows refused to place window ${hwnd}`);
	console.log(
		`browser link: placed ${moves.length} and restored ${restores.length} windows in ${Date.now() - startedAt}ms`,
	);
}
