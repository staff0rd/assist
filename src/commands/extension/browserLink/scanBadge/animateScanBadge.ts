import type { buildScanBadge } from "./buildScanBadge";
import { paintScanBadge } from "./paintScanBadge";
import { prefersStill } from "./prefersStill";
import { STILL_FRAME, scanBadgeMotion } from "./scanBadgeMotion";

export function animateScanBadge(
	badge: ReturnType<typeof buildScanBadge>,
): () => void {
	if (prefersStill()) {
		paintScanBadge(badge, STILL_FRAME);
		return () => undefined;
	}
	const startedAt = performance.now();
	const animate = (now: number): void => {
		paintScanBadge(badge, scanBadgeMotion((now - startedAt) / 1000));
		frameId = requestAnimationFrame(animate);
	};
	let frameId = requestAnimationFrame(animate);
	return () => cancelAnimationFrame(frameId);
}
