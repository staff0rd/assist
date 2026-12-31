import { describe, expect, it } from "vitest";
import { usageItemStatFigures } from "./usageItemStatFigures";

const summary = {
	itemCount: 4,
	doneCount: 3,
	repoCount: 1,
	medianPhases: 3.5,
	medianActiveMs: 2_700_000,
	medianCostUsd: 21,
	costItemCount: 3,
};

describe("usageItemStatFigures", () => {
	it("keeps an interpolated phase median to one decimal", () => {
		expect(usageItemStatFigures(summary).phases).toBe("3.5");
	});

	it("spreads the medians over the median phase count", () => {
		const figures = usageItemStatFigures(summary);

		expect(figures.activeFoot).toBe("12m 51s per phase");
		expect(figures.cost).toBe("$21.00");
		expect(figures.costFoot).toBe("$6.00 per phase · over 3 items with a cost");
	});

	it("says repo in the singular for a single repo", () => {
		expect(usageItemStatFigures(summary).itemsFoot).toBe(
			"across 1 repo · 3 done",
		);
	});

	it("counts no phases as one so the per-phase figures stay finite", () => {
		const figures = usageItemStatFigures({
			...summary,
			medianPhases: 0,
			medianActiveMs: 0,
			medianCostUsd: 0,
			costItemCount: 1,
		});

		expect(figures.phases).toBe("0");
		expect(figures.activeFoot).toBe("0s per phase");
		expect(figures.costFoot).toBe("$0.00 per phase · over 1 item with a cost");
	});

	it("shows a dash when no item has a cost", () => {
		const figures = usageItemStatFigures({
			...summary,
			medianCostUsd: null,
			costItemCount: 0,
		});

		expect(figures.cost).toBe("—");
		expect(figures.costFoot).toBe("over 0 items with a cost");
	});
});
