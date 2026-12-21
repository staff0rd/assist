type Tile = {
	x: number;
	y: number;
	w: number;
	h: number;
	radius: number;
	cx: number;
	cy: number;
	deg: number;
	from: string;
	to: string;
};

export function roundedTile(ctx: CanvasRenderingContext2D, tile: Tile): void {
	const { x, y, w, h, radius, cx, cy, deg, from, to } = tile;
	ctx.save();
	ctx.translate(cx, cy);
	ctx.rotate((deg * Math.PI) / 180);
	ctx.translate(-cx, -cy);
	const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
	gradient.addColorStop(0, from);
	gradient.addColorStop(1, to);
	ctx.fillStyle = gradient;
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, radius);
	ctx.fill();
	ctx.restore();
}
