import { createMouse } from "./createMouse";
import { createScanLinger } from "./createScanLinger";
import { createShade } from "./createShade";
import type { MouseGesture, MouseTarget } from "./MouseTarget";
import { moveStage } from "./moveStage";
import { showDoing } from "./showDoing";

const LINGER_MS = 4000;

export type ScanBadgeOptions = {
	doing?: string;
	fileName?: string;
	acting?: boolean;
};

export function createScanBadge() {
	const mouse = createMouse();
	const shade = createShade();
	const linger = createScanLinger({ lingerMs: LINGER_MS, ...shade });
	return {
		begin({ doing, fileName, acting }: ScanBadgeOptions): () => void {
			const release = linger.begin();
			const badge = shade.badge();
			if (badge) {
				if (!acting) moveStage(badge.stage);
				showDoing(badge.labels, doing, fileName);
			}
			return release;
		},
		async act(target: MouseTarget, gesture: MouseGesture): Promise<void> {
			const badge = shade.badge();
			if (!badge) return;
			moveStage(badge.stage, target);
			await mouse.act(badge, target, gesture);
		},
	};
}
