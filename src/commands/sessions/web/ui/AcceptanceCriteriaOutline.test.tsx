// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AcceptanceCriteriaOutline } from "./AcceptanceCriteriaOutline";
import type { AcceptanceCriterion } from "./splitAcceptanceCriteria";

afterEach(cleanup);

const outline = (...spec: [number, string][]): AcceptanceCriterion[] =>
	spec.map(([depth, text]) => ({ depth, text }));

const visibleTexts = () =>
	screen
		.getAllByRole("textbox")
		.map((field) => (field as HTMLTextAreaElement).value);

describe("AcceptanceCriteriaOutline collapse all", () => {
	it("collapses every criterion with sub-criteria to the top level", () => {
		const items = outline(
			[0, "a"],
			[1, "a1"],
			[2, "a1a"],
			[0, "b"],
			[0, "c"],
			[1, "c1"],
		);
		const onChange = vi.fn();
		render(<AcceptanceCriteriaOutline items={items} onChange={onChange} />);
		expect(visibleTexts()).toEqual(["a", "a1", "a1a", "b", "c", "c1"]);

		fireEvent.click(screen.getByRole("button", { name: "Collapse all" }));

		expect(visibleTexts()).toEqual(["a", "b", "c"]);
		expect(screen.getByText("+2")).toBeTruthy();
		expect(screen.getByText("+1")).toBeTruthy();
		expect(onChange).not.toHaveBeenCalled();
	});

	it("hides the button when no criterion has sub-criteria", () => {
		render(
			<AcceptanceCriteriaOutline
				items={outline([0, "a"], [0, "b"])}
				onChange={() => {}}
			/>,
		);
		expect(screen.queryByRole("button", { name: "Collapse all" })).toBeNull();
	});
});
