import { logPlacement } from "./logPlacement";
import { planTiles } from "./planTiles";
import type { Desktop, Opening, WindowTilerParts } from "./types";

export async function tileDesktop(
	desktop: Desktop,
	{ placeWindows, tracked }: Pick<WindowTilerParts, "placeWindows" | "tracked">,
	opening?: Opening,
): Promise<void> {
	const startedAt = Date.now();
	const trackedBefore = tracked.load();
	const plan = planTiles(desktop, trackedBefore, opening);
	const { tracked: planned, ...placement } = plan;
	const { moves, restores, close } = placement;
	const moving = new Set(moves.map(({ hwnd }) => hwnd));
	const restoring = new Set(restores.map(({ hwnd }) => hwnd));
	const closing = trackedBefore.filter(({ hwnd }) => hwnd === close);
	const beforePlacing = [
		...trackedBefore.filter(({ hwnd }) => restoring.has(hwnd)),
		...closing,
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
	const refused = placed.filter(({ ok }) => !ok).map(({ hwnd }) => hwnd);
	const stillOpen = closing.filter(({ hwnd }) => refused.includes(hwnd));
	tracked.save([
		...planned.map((entry) => ({
			...entry,
			placedFrame: frames.get(entry.hwnd) ?? entry.placedFrame,
		})),
		...stillOpen,
	]);
	logPlacement(placement, refused, Date.now() - startedAt);
}
