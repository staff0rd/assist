import type { buildScanBadge } from "./buildScanBadge";
import { paintScanBadge } from "./paintScanBadge";
import { prefersStill } from "./prefersStill";
import { STILL_FRAME, scanBadgeMotion } from "./scanBadgeMotion";

export function animateScanBadge(
	badge: ReturnType<typeof buildScanBadge>,
): () => void {
	// why: a background tab runs no animation frames, so the logo would be blank when the tab appears
	paintScanBadge(badge, STILL_FRAME);
	if (prefersStill()) return () => undefined;
	const startedAt = performance.now();
	const animate = (now: number): void => {
		paintScanBadge(badge, scanBadgeMotion((now - startedAt) / 1000));
		frameId = requestAnimationFrame(animate);
	};
	let frameId = requestAnimationFrame(animate);
	return () => cancelAnimationFrame(frameId);
}
