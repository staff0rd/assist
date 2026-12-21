import { roundedTile } from "./roundedTile";
import type { ScanBadgeFrame } from "./scanBadgeMotion";

const ICON_PX = 52;
const ICON_SCALE = 24 / ICON_PX;
const ICON_INSET = 5;

export function drawIconTiles(
	ctx: CanvasRenderingContext2D,
	frame: ScanBadgeFrame,
): void {
	ctx.translate(ICON_INSET, ICON_INSET);
	ctx.scale(ICON_SCALE, ICON_SCALE);
	ctx.save();
	ctx.translate(ICON_PX / 2, ICON_PX / 2);
	ctx.scale(frame.zoom, frame.zoom);
	ctx.translate(-ICON_PX / 2, -ICON_PX / 2);
	roundedTile(ctx, {
		x: 4,
		y: 7,
		w: 24,
		h: 24,
		radius: 7,
		cx: 16,
		cy: 19,
		deg: 45,
		from: "#c46bff",
		to: "#6a2cf0",
	});
	ctx.globalAlpha = 0.93;
	roundedTile(ctx, {
		x: 22,
		y: 19,
		w: 24,
		h: 24,
		radius: 7,
		cx: 34,
		cy: 31,
		deg: 45,
		from: "#4fc3ff",
		to: "#1f6bff",
	});
	ctx.globalAlpha = 1;
	ctx.restore();
	roundedTile(ctx, {
		x: 19,
		y: 16,
		w: 12,
		h: 18,
		radius: 6,
		cx: 25,
		cy: 25,
		deg: -40 + frame.spinDeg,
		from: "#ffffff",
		to: "#e2e4f4",
	});
}
