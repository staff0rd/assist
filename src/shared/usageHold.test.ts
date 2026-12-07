import { describe, expect, it } from "vitest";
import { SEVEN_DAY_SECONDS } from "./rateLimitLevel";
import { usageHold } from "./usageHold";

const now = 1_000_000;
const iso = (seconds: number) => new Date(seconds * 1000).toISOString();

describe("usageHold", () => {
	it("is undefined while every window is ok", () => {
		expect(usageHold(undefined, undefined, now)).toBeUndefined();
		expect(
			usageHold(
				{ five_hour: { used_percentage: 10, resets_at: now + 9000 } },
				undefined,
				now,
			),
		).toBeUndefined();
	});

	it("resumes when the window's projection falls back to ok", () => {
		// 7d window half elapsed at 60% projects to 120%; with no more usage it is 75% projected at 80% elapsed
		const resetsAt = now + SEVEN_DAY_SECONDS / 2;
		expect(
			usageHold(
				{ seven_day: { used_percentage: 60, resets_at: resetsAt } },
				undefined,
				now,
			),
		).toEqual({
			windows: [{ window: "seven_day", level: "over" }],
			resumesAt: iso(resetsAt - SEVEN_DAY_SECONDS * 0.2),
		});
	});

	it("resumes at the reset when usage is already past the ok boundary", () => {
		const resetsAt = now + 3600;
		expect(
			usageHold(
				{ five_hour: { used_percentage: 90, resets_at: resetsAt } },
				"codex",
				now,
			),
		).toEqual({
			windows: [{ window: "five_hour", level: "over" }],
			harness: "codex",
			resumesAt: iso(resetsAt),
		});
	});

	it("takes the latest resume across blocking windows", () => {
		const fiveHourReset = now + 3600;
		const sevenDayReset = now + SEVEN_DAY_SECONDS / 2;
		const hold = usageHold(
			{
				five_hour: { used_percentage: 90, resets_at: fiveHourReset },
				seven_day: { used_percentage: 60, resets_at: sevenDayReset },
			},
			undefined,
			now,
		);
		expect(hold?.windows.map((w) => w.window)).toEqual([
			"five_hour",
			"seven_day",
		]);
		expect(hold?.resumesAt).toBe(iso(sevenDayReset - SEVEN_DAY_SECONDS * 0.2));
	});
});
