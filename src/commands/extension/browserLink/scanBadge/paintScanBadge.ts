import { type buildScanBadge, ringBackground } from "./buildScanBadge";
import { drawScanBadgeIcon } from "./drawScanBadgeIcon";
import type { ScanBadgeFrame } from "./scanBadgeMotion";

type Badge = ReturnType<typeof buildScanBadge>;

export function paintScanBadge(badge: Badge, frame: ScanBadgeFrame): void {
	badge.halo.style.opacity = String(frame.glow);
	badge.ring.style.background = ringBackground(frame.ringDeg);
	drawScanBadgeIcon(badge.canvas, frame);
}
