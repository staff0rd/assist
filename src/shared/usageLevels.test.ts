import { describe, expect, it } from "vitest";
import { usageLevels } from "./usageLevels";

const now = 1_000_000;
const resetsIn = (seconds: number) => now + seconds;

describe("usageLevels", () => {
	it("is ok with no reading", () => {
		expect(usageLevels(undefined, now)).toEqual({
			five_hour: "ok",
			seven_day: "ok",
		});
	});

	it("projects each window to ok, warn or over", () => {
		expect(
			usageLevels(
				{
					five_hour: { used_percentage: 10, resets_at: resetsIn(9000) },
					seven_day: { used_percentage: 60, resets_at: resetsIn(302400) },
				},
				now,
			),
		).toEqual({ five_hour: "ok", seven_day: "over" });
		expect(
			usageLevels(
				{ five_hour: { used_percentage: 40, resets_at: resetsIn(9000) } },
				now,
			).five_hour,
		).toBe("warn");
	});

	it("treats a reading whose reset has passed as ok", () => {
		expect(
			usageLevels(
				{ five_hour: { used_percentage: 120, resets_at: now - 1 } },
				now,
			).five_hour,
		).toBe("ok");
	});
});
