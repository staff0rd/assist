export type Point = { x: number; y: number };

const CURVE = 0.08;

export function pointOnGlide(from: Point, to: Point, progress: number): Point {
	const eased =
		progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
	const bend = Math.sin(Math.PI * eased) * CURVE;
	const dx = to.x - from.x;
	const dy = to.y - from.y;
	return {
		x: from.x + dx * eased - dy * bend,
		y: from.y + dy * eased + dx * bend,
	};
}
