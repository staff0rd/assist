import { describe, expect, it } from "vitest";
import { formatIdleCompactionStats } from "./formatIdleCompactionStats";

describe("formatIdleCompactionStats", () => {
	it("prints count, p50/p90 duration and the within-TTL share", () => {
		expect(
			formatIdleCompactionStats({
				count: 4,
				p50DurationMs: 30_000,
				p90DurationMs: 46_500,
				withinTtl: 3,
			}),
		).toBe(
			"Idle compactions: 4\nDuration p50: 30.0s, p90: 46.5s\nWithin cache TTL (cache hit): 3/4 (75%)",
		);
	});

	it("says when nothing is recorded", () => {
		expect(
			formatIdleCompactionStats({
				count: 0,
				p50DurationMs: null,
				p90DurationMs: null,
				withinTtl: 0,
			}),
		).toBe("No idle compactions recorded");
	});
});
