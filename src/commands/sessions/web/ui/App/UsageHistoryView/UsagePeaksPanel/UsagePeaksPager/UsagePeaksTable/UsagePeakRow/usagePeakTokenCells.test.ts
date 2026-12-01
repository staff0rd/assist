import { describe, expect, it } from "vitest";
import type { UsagePeakRow } from "../../../../../../../../../../shared/db/listUsagePeaks";
import { usagePeakTokenCells } from "./usagePeakTokenCells";

const peak = (tokens: Partial<UsagePeakRow>): UsagePeakRow => ({
	window: "seven_day",
	resetsAt: 1_800_000_000,
	segment: 0,
	usedPercentage: 40,
	resetDetected: false,
	tokensUp: 0,
	tokensDown: 0,
	cacheWriteTokens: null,
	cacheReadTokens: null,
	createdAt: new Date("2026-12-01T00:00:00Z"),
	avgContextPct: null,
	phaseCount: null,
	...tokens,
});

describe("usagePeakTokenCells", () => {
	it("formats each token column", () => {
		expect(
			usagePeakTokenCells(
				peak({
					tokensDown: 14_100,
					cacheWriteTokens: 5_800_000,
					cacheReadTokens: 200_300_000,
					tokensUp: 2_300_000,
				}),
			),
		).toEqual({
			input: "14.1k",
			cacheWrite: "5.8M",
			cacheRead: "200.3M",
			output: "2.3M",
		});
	});

	it("shows — for cache on rows recorded before cache was tracked", () => {
		expect(
			usagePeakTokenCells(peak({ tokensDown: 12_700, tokensUp: 2_600_000 })),
		).toEqual({
			input: "12.7k",
			cacheWrite: "—",
			cacheRead: "—",
			output: "2.6M",
		});
	});

	it("shows a recorded 0 for cache", () => {
		expect(
			usagePeakTokenCells(
				peak({
					tokensDown: 10,
					tokensUp: 5,
					cacheWriteTokens: 0,
					cacheReadTokens: 0,
				}),
			),
		).toEqual({ input: "10", cacheWrite: "0", cacheRead: "0", output: "5" });
	});

	it("shows — throughout for a cycle never credited", () => {
		expect(usagePeakTokenCells(peak({}))).toEqual({
			input: "—",
			cacheWrite: "—",
			cacheRead: "—",
			output: "—",
		});
	});
});
