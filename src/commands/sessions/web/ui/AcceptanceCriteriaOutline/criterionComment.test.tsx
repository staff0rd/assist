// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AcceptanceCriteriaOutline } from "../AcceptanceCriteriaOutline";

afterEach(cleanup);

const items = [
	{ depth: 0, text: "first criterion" },
	{ depth: 1, text: "nested criterion text" },
];

function renderOutline(unavailable?: string) {
	const onComment = vi.fn();
	const onChange = vi.fn();
	render(
		<AcceptanceCriteriaOutline
			items={items}
			onChange={onChange}
			onComment={onComment}
			commentUnavailable={unavailable}
		/>,
	);
	return { onComment, onChange };
}

const row = (number: string) =>
	screen.getByLabelText(`Criterion ${number}`) as HTMLTextAreaElement;

function select(field: HTMLTextAreaElement, start: number, end: number) {
	field.setSelectionRange(start, end);
	fireEvent.mouseUp(field, { clientX: 10, clientY: 10 });
}

const note = () => screen.queryByPlaceholderText("Add a note…");

describe("AcceptanceCriteriaOutline comments", () => {
	it("opens the popover quoting a nested row's selection", () => {
		renderOutline();

		select(row("1.1"), 7, 16);

		expect(note()).toBeTruthy();
		expect(screen.getByText("criterion")).toBeTruthy();
	});

	it("sends the quote, criterion number and note, then clears the selection", () => {
		const { onComment } = renderOutline();
		const field = row("1.1");
		select(field, 7, 16);

		fireEvent.change(note() as HTMLElement, { target: { value: "reword" } });
		fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));

		expect(onComment).toHaveBeenCalledWith({
			quote: "criterion",
			numbers: ["1.1"],
			note: "reword",
		});
		expect(field.selectionStart).toBe(field.selectionEnd);
	});

	it("ignores a collapsed selection", () => {
		renderOutline();

		select(row("1"), 3, 3);

		expect(note()).toBeNull();
	});

	it("dismisses the popover on Esc in the row", async () => {
		renderOutline();
		const field = row("1");
		select(field, 0, 5);

		fireEvent.keyDown(field, { key: "Escape" });

		await waitFor(() => expect(note()).toBeNull());
	});

	it("dismisses the popover when the row is typed in", async () => {
		const { onChange } = renderOutline();
		const field = row("1");
		select(field, 0, 5);

		fireEvent.change(field, { target: { value: "first criterion!" } });

		expect(onChange).toHaveBeenCalled();
		await waitFor(() => expect(note()).toBeNull());
	});

	it("shows the unavailable message instead of the note form", () => {
		renderOutline("Comments are unavailable — that session is no longer live.");

		select(row("1"), 0, 5);

		expect(note()).toBeNull();
		expect(screen.getByText(/session is no longer live/)).toBeTruthy();
	});

	it("does nothing without onComment", () => {
		render(<AcceptanceCriteriaOutline items={items} onChange={vi.fn()} />);

		select(row("1"), 0, 5);

		expect(note()).toBeNull();
	});
});
