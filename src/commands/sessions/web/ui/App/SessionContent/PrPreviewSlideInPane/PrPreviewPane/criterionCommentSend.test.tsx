// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { makeSessionInfo } from "../../../../../../../../test/mothers/makeSessionInfo";
import { PrPreviewPane } from "../PrPreviewPane";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const preview: PrPreview = {
	requestId: "c1",
	title: "Edit acme/widgets#7: Tidy",
	body: ["## Acceptance criteria", "", "1. first", "   1. nested words"].join(
		"\n",
	),
	prNumber: null,
	kind: "github-issue-edit",
};

function commentOn(number: string, start: number, end: number) {
	const field = screen.getByLabelText(
		`Criterion ${number}`,
	) as HTMLTextAreaElement;
	field.setSelectionRange(start, end);
	fireEvent.mouseUp(field, { clientX: 5, clientY: 5 });
	fireEvent.change(screen.getByPlaceholderText("Add a note…"), {
		target: { value: "be specific" },
	});
	return field;
}

describe("PrPreviewPane criterion comments", () => {
	it("sends the quote, criterion number and note to the session agent", () => {
		vi.useFakeTimers();
		const session = makeSessionInfo();
		const sendInput = vi.fn();
		render(
			<PrPreviewPane
				preview={preview}
				session={session}
				sessionId={session.id}
				sendInput={sendInput}
				onDecision={vi.fn()}
			/>,
		);
		commentOn("1.1", 7, 12);

		fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));

		const [id, pasted] = sendInput.mock.calls[0] as [string, string];
		expect(id).toBe(session.id);
		expect(pasted).toContain("On acceptance criterion 1.1:");
		expect(pasted).toContain("> words");
		expect(pasted).toContain("be specific");
		expect(screen.getByText("Comment sent to repo/session")).toBeTruthy();
		act(() => vi.runAllTimers());
		expect(sendInput).toHaveBeenLastCalledWith(session.id, "\r");
		expect(screen.queryByText(/Comments \(/)).toBeNull();
	});

	it("shows the unavailable message without a live session", () => {
		render(<PrPreviewPane preview={preview} onDecision={vi.fn()} />);
		const field = screen.getByLabelText("Criterion 1") as HTMLTextAreaElement;
		field.setSelectionRange(0, 5);
		fireEvent.mouseUp(field);

		expect(screen.getByText(/session is no longer live/)).toBeTruthy();
	});
});
