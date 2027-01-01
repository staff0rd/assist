import { describe, expect, it } from "vitest";
import { cpuHistorySampleCount } from "./cpuHistorySampleCount";

describe("cpuHistorySampleCount", () => {
	it("holds one sample every 5 seconds of the window", () => {
		expect(cpuHistorySampleCount(1)).toBe(12);
		expect(cpuHistorySampleCount(5)).toBe(60);
	});

	it("keeps at least two samples so a line can be drawn", () => {
		expect(cpuHistorySampleCount(0.01)).toBe(2);
	});
});
