const CYCLE_S = 2.8;
const MIN_DEG_PER_S = 90;
const MAX_DEG_PER_S = 1000;
const BREATH_DEG = 720;
const OMEGA = (2 * Math.PI) / CYCLE_S;
const SWING = (MAX_DEG_PER_S - MIN_DEG_PER_S) / 2;

export type ScanBadgeFrame = {
	spinDeg: number;
	ringDeg: number;
	zoom: number;
	glow: number;
};

export const STILL_FRAME: ScanBadgeFrame = {
	spinDeg: 0,
	ringDeg: 0,
	zoom: 1,
	glow: 0.6,
};

export function scanBadgeMotion(seconds: number): ScanBadgeFrame {
	const spinDeg =
		(MIN_DEG_PER_S + SWING) * seconds -
		(SWING / OMEGA) * Math.sin(OMEGA * seconds);
	const pace = (1 - Math.cos(OMEGA * seconds)) / 2;
	const swell =
		Math.sin((spinDeg / BREATH_DEG) * 2 * Math.PI) * (0.35 + 0.65 * pace);
	return {
		spinDeg,
		ringDeg: (spinDeg * 0.5) % 360,
		zoom: 1 + 0.09 * swell,
		glow: 0.6 + 0.4 * swell,
	};
}
