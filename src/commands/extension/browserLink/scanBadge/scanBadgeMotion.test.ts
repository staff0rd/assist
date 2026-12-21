import { describe, expect, it } from "vitest";
import { scanBadgeMotion } from "./scanBadgeMotion";

const CYCLE = 2.8;
const STEP = 0.001;
const samples = Array.from({ length: 2000 }, (_, i) => (i / 2000) * CYCLE * 2);

function speed(t: number): number {
	return (
		(scanBadgeMotion(t + STEP).spinDeg - scanBadgeMotion(t - STEP).spinDeg) /
		(2 * STEP)
	);
}

describe("scanBadgeMotion", () => {
	it("spins at about a quarter turn per second at rest and 2¾ at peak", () => {
		expect(speed(0)).toBeCloseTo(90, 0);
		expect(speed(CYCLE / 2)).toBeCloseTo(1000, 0);
	});

	it("never stops spinning", () => {
		for (const t of samples) expect(speed(t)).toBeGreaterThanOrEqual(89);
	});

	it("swells and eases symmetrically over each cycle", () => {
		for (const t of samples.slice(1, 1000))
			expect(speed(t)).toBeCloseTo(speed(CYCLE - t), 3);
	});

	it("moves continuously between frames", () => {
		for (const t of samples) {
			const a = scanBadgeMotion(t);
			const b = scanBadgeMotion(t + 1 / 240);
			expect(Math.abs(b.spinDeg - a.spinDeg)).toBeLessThan(5);
			expect(Math.abs(b.zoom - a.zoom)).toBeLessThan(0.01);
			expect(Math.abs(b.glow - a.glow)).toBeLessThan(0.05);
		}
	});

	it("keeps the ring at half the pill's angle and the zoom within ±9%", () => {
		for (const t of samples) {
			const frame = scanBadgeMotion(t);
			expect(frame.ringDeg).toBeCloseTo((frame.spinDeg / 2) % 360, 6);
			expect(Math.abs(frame.zoom - 1)).toBeLessThanOrEqual(0.09 + 1e-9);
		}
	});

	it("breathes deepest at peak speed", () => {
		const depth = (from: number, to: number) => {
			let most = 0;
			for (let t = from; t < to; t += 0.001)
				most = Math.max(most, Math.abs(scanBadgeMotion(t).zoom - 1));
			return most;
		};
		expect(depth(CYCLE * 0.4, CYCLE * 0.6)).toBeGreaterThan(
			depth(-CYCLE * 0.1, CYCLE * 0.1),
		);
	});
});
