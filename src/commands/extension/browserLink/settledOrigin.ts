import { screenOrigin } from "./screenOrigin";
import type { Point } from "./scanBadge/pointOnGlide";

const STEADY_MS = 150;
const SETTLE_CAP_MS = 500;
const POLL_MS = 15;

// why: Firefox moves the pages around an embedded one in other processes, so its origin is stale for a while after a scroll
export async function settledOrigin(
	page: Window | null,
): Promise<Point | undefined> {
	const startedAt = performance.now();
	let steadySince = startedAt;
	let origin = screenOrigin(page);
	while (origin) {
		const now = performance.now();
		if (now - steadySince >= STEADY_MS || now - startedAt >= SETTLE_CAP_MS)
			return origin;
		await new Promise((resolve) => setTimeout(resolve, POLL_MS));
		const latest = screenOrigin(page);
		if (latest?.x !== origin.x || latest.y !== origin.y)
			steadySince = performance.now();
		origin = latest;
	}
	return undefined;
}
