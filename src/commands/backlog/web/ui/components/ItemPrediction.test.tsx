// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ItemPrediction } from "./ItemPrediction";

afterEach(cleanup);

describe("ItemPrediction", () => {
	it("renders nothing without a prediction line", () => {
		const { container } = render(
			<ItemPrediction
				comments={[{ text: "w", timestamp: "t", type: "why" }]}
			/>,
		);

		expect(container.innerHTML).toBe("");
	});

	it("shows the prediction id", () => {
		render(
			<ItemPrediction
				comments={[{ text: "gate-recipe", timestamp: "t", type: "prediction" }]}
			/>,
		);

		expect(screen.getByText("Prediction")).toBeTruthy();
		expect(screen.getByText("gate-recipe")).toBeTruthy();
	});

	it("shows the noPrediction reason", () => {
		render(
			<ItemPrediction
				comments={[
					{ text: "Refactor only", timestamp: "t", type: "no-prediction" },
				]}
			/>,
		);

		expect(screen.getByText("No prediction")).toBeTruthy();
		expect(screen.getByText("Refactor only")).toBeTruthy();
	});
});
