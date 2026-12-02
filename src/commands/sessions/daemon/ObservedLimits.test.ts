import { describe, expect, it } from "vitest";
import { ObservedLimits } from "./ObservedLimits";

describe("ObservedLimits.levels", () => {
	it("reads an SDK harness's levels from the plan account it draws on", () => {
		const limits = new ObservedLimits();
		const now = Math.floor(Date.now() / 1000);
		limits.observe(undefined, {
			seven_day: { used_percentage: 16, resets_at: now + 5.6 * 86400 },
		});
		expect(limits.levels("claude-sdk").seven_day).toBe("warn");
	});
});
