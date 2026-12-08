import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeBacklogItem } from "../../../test/mothers/makeBacklogItem";
import { printPrediction } from "./printPrediction";

describe("printPrediction", () => {
	let logSpy: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		logSpy.mockRestore();
	});

	const output = () =>
		logSpy.mock.calls.map((c: unknown[]) => String(c[0])).join("\n");

	it("prints nothing without a prediction line", () => {
		printPrediction(makeBacklogItem());

		expect(logSpy).not.toHaveBeenCalled();
	});

	it("prints the prediction id", () => {
		printPrediction(
			makeBacklogItem({
				comments: [
					{ text: "gate-recipe", timestamp: "now", type: "prediction" },
				],
			}),
		);

		expect(output()).toContain("Prediction: gate-recipe");
	});

	it("prints the noPrediction reason", () => {
		printPrediction(
			makeBacklogItem({
				comments: [
					{ text: "Refactor only", timestamp: "now", type: "no-prediction" },
				],
			}),
		);

		expect(output()).toContain("No prediction: Refactor only");
	});
});
