import { describe, expect, it } from "vitest";
import { cpuUsagePercent } from "./cpuUsagePercent";

function core(busy: number, idle: number) {
	return { times: { user: busy, nice: 0, sys: 0, idle, irq: 0 } };
}

describe("cpuUsagePercent", () => {
	it("measures only the time since the previous sample", () => {
		expect(cpuUsagePercent([core(900, 100)], [core(925, 175)])).toBe(25);
	});

	it("averages across every core", () => {
		expect(
			cpuUsagePercent([core(0, 0), core(0, 0)], [core(100, 0), core(0, 100)]),
		).toBe(50);
	});

	it("counts user, nice, sys and irq time as busy", () => {
		const times = { user: 10, nice: 10, sys: 10, irq: 10, idle: 60 };
		expect(cpuUsagePercent([core(0, 0)], [{ times }])).toBe(40);
	});

	it("rounds to a whole percentage", () => {
		expect(cpuUsagePercent([core(0, 0)], [core(1, 2)])).toBe(33);
	});

	it("has no reading when no time has passed", () => {
		expect(cpuUsagePercent([core(5, 5)], [core(5, 5)])).toBeNull();
		expect(cpuUsagePercent([], [])).toBeNull();
	});

	it("stays within 0 and 100 when a counter runs backwards", () => {
		expect(cpuUsagePercent([core(0, 50)], [core(100, 40)])).toBe(100);
		expect(cpuUsagePercent([core(50, 0)], [core(40, 100)])).toBe(0);
	});
});
