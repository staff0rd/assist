import { describe, expect, it } from "vitest";
import type { Activity } from "../../../../shared/emitActivity";
import { activityPhaseLabel } from "./activityPhaseLabel";

const activity = (phase: number, totalPhases: number): Activity => ({
	kind: "backlog",
	itemId: 1,
	itemName: "Item",
	phase,
	phaseName: "Phase",
	totalPhases,
	startedAt: 0,
});

describe("activityPhaseLabel", () => {
	it("labels an authored phase out of the authored count", () => {
		expect(activityPhaseLabel(activity(2, 4))).toBe("phase 2 of 3");
	});

	it("labels the appended phase as Review", () => {
		expect(activityPhaseLabel(activity(4, 4))).toBe("Review");
	});

	it("labels a Refresh docs item's single phase as phase 1 of 1", () => {
		expect(activityPhaseLabel(activity(1, 2))).toBe("phase 1 of 1");
	});
});
