// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HighLevelDiffComments } from "./HighLevelDiffComments";
import { newStoryDraft } from "./RefinePane/newStoryDraft";
import { RefineStoryContent } from "./RefinePane/RefineStoryContent";

afterEach(cleanup);

const story = {
	...newStoryDraft("acme/widgets", [
		{ depth: 0, text: "first criterion" },
		{ depth: 0, text: "second criterion" },
	]),
	number: 14,
	title: "Second",
};

function renderEdit(comments: HighLevelDiffComments) {
	render(
		<RefineStoryContent
			story={story}
			editing
			actions={{
				criteria: {} as never,
				remove: vi.fn(),
				keep: vi.fn(),
				close: vi.fn(),
			}}
			onChange={vi.fn()}
			onVerdict={vi.fn()}
			onFix={{ use: vi.fn(), undo: vi.fn() }}
			comments={comments}
		/>,
	);
}

function selectInRow(number: string, start: number, end: number) {
	const field = screen.getByLabelText(
		`Criterion ${number}`,
	) as HTMLTextAreaElement;
	field.setSelectionRange(start, end);
	fireEvent.mouseUp(field, { clientX: 10, clientY: 10 });
	return field;
}

const note = () => screen.queryByPlaceholderText("Add a note…");

describe("RefinePane criterion comments in edit mode", () => {
	it("sends the selected criterion text and note to onComment", () => {
		const onComment = vi.fn();
		renderEdit({ onComment });

		const field = selectInRow("2", 0, 6);
		fireEvent.change(note() as HTMLElement, { target: { value: "reword" } });
		fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));

		expect(onComment).toHaveBeenCalledWith(
			expect.objectContaining({
				path: 'Refine pane, acme/widgets#14 "Second"',
				quote: "second",
				startLine: 6,
				note: expect.stringContaining("On acceptance criterion 2: reword"),
			}),
		);
		expect(field.selectionStart).toBe(field.selectionEnd);
	});

	it("shows the pane's unavailable message instead of the note form", () => {
		renderEdit({ unavailable: "That session is no longer live." });

		selectInRow("1", 0, 5);

		expect(note()).toBeNull();
		expect(screen.getByText("That session is no longer live.")).toBeTruthy();
	});
});
