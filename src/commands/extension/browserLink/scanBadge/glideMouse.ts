import { type Point, pointOnGlide } from "./pointOnGlide";

const GLIDE_MS = 450;
const GLIDE_CAP_MS = 750;

export function glideMouse(
	from: Point,
	to: Point,
	place: (point: Point) => void,
): Promise<void> {
	return new Promise((resolve) => {
		const startedAt = performance.now();
		const arrive = (): void => {
			clearTimeout(cap);
			cancelAnimationFrame(frameId);
			resolve();
		};
		// why: a covered window may run no animation frames, which must not hold up the action
		const cap = setTimeout(arrive, GLIDE_CAP_MS);
		const step = (): void => {
			const progress = (performance.now() - startedAt) / GLIDE_MS;
			if (progress >= 1) return arrive();
			place(pointOnGlide(from, to, progress));
			frameId = requestAnimationFrame(step);
		};
		let frameId = requestAnimationFrame(step);
	});
}
