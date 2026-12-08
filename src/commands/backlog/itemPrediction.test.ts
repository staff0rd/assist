import { describe, expect, it } from "vitest";
import { itemPrediction } from "./itemPrediction";

describe("itemPrediction", () => {
	it("returns undefined when no prediction line is recorded", () => {
		expect(itemPrediction(undefined)).toBeUndefined();
		expect(itemPrediction([{ type: "why", text: "w" }])).toBeUndefined();
	});

	it("reads a prediction id", () => {
		expect(
			itemPrediction([
				{ type: "why", text: "w" },
				{ type: "prediction", text: "gate-recipe" },
			]),
		).toEqual({ label: "Prediction", text: "gate-recipe" });
	});

	it("reads a noPrediction reason", () => {
		expect(
			itemPrediction([{ type: "no-prediction", text: "Refactor only" }]),
		).toEqual({ label: "No prediction", text: "Refactor only" });
	});

	it("uses the latest line when several are recorded", () => {
		expect(
			itemPrediction([
				{ type: "prediction", text: "old" },
				{ type: "no-prediction", text: "new" },
			]),
		).toEqual({ label: "No prediction", text: "new" });
	});
});
