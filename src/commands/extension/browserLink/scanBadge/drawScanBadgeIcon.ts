import { drawIconTiles } from "./drawIconTiles";
import type { ScanBadgeFrame } from "./scanBadgeMotion";

export const BADGE_PX = 96;

const ARTWORK_PX = 34;

export function drawScanBadgeIcon(
	canvas: HTMLCanvasElement,
	frame: ScanBadgeFrame,
): void {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const dpr = globalThis.devicePixelRatio || 1;
	const px = Math.round(BADGE_PX * dpr);
	if (canvas.width !== px) {
		canvas.width = px;
		canvas.height = px;
	}
	const scale = px / ARTWORK_PX;
	ctx.setTransform(scale, 0, 0, scale, 0, 0);
	ctx.clearRect(0, 0, ARTWORK_PX, ARTWORK_PX);
	drawIconTiles(ctx, frame);
}
