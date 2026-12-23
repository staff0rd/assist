// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../test/mothers/makeSessionInfo";
import { selectPreviewText } from "../../../../../../../../../test/selectPreviewText";
import { PrPreviewSlideIn } from "./PrPreviewSlideIn";

const show = {
	requestId: "show-1",
	title: "Stacked notes",
	body: "Stacked body text",
	prNumber: null,
	kind: "show" as const,
};

afterEach(cleanup);

const ask = {
	...show,
	requestId: "ask-1",
	title: "Plan",
	kind: "ask" as const,
};
const miro = {
	...show,
	requestId: "miro-1",
	title: "Boxes",
	kind: "miro-board" as const,
};
const question = {
	...show,
	requestId: "question-1",
	body: JSON.stringify({ questions: [] }),
	kind: "question" as const,
};
const check = {
	...show,
	requestId: "check-1",
	body: JSON.stringify({ title: "Works", steps: ["Look"] }),
	kind: "check" as const,
};
const closed = expect.objectContaining({ dismissed: true, comments: [] });

describe("PrPreviewSlideIn closing without a decision", () => {
	it.each([ask, miro, show, question, check])(
		"dismisses a $kind preview from its header",
		(preview) => {
			const onDecision = vi.fn();
			render(<PrPreviewSlideIn rendered={preview} onDecision={onDecision} />);

			fireEvent.click(
				screen.getByRole("button", { name: "Close without deciding" }),
			);

			expect(onDecision).toHaveBeenCalledExactlyOnceWith(
				preview.requestId,
				"reject",
				closed,
			);
		},
	);

	it("dismisses another tab's preview from that tab", () => {
		const onDecision = vi.fn();
		render(
			<PrPreviewSlideIn
				rendered={show}
				tabs={{
					previews: [show, ask],
					selectedId: show.requestId,
					onSelect: vi.fn(),
					markerOf: () => undefined,
				}}
				onDecision={onDecision}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Close Plan" }));

		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"ask-1",
			"reject",
			closed,
		);
	});
});

describe("PrPreviewSlideIn show tab", () => {
	it("sends a selection comment from a show pane to the session", async () => {
		const sendInput = vi.fn();
		const onDecision = vi.fn();
		render(
			<PrPreviewSlideIn
				rendered={show}
				session={makeSessionInfo({
					id: "daemon-1",
					name: "show-42",
					commandType: "claude",
					status: "running",
				})}
				sendInput={sendInput}
				onDecision={onDecision}
			/>,
		);

		selectPreviewText(document.body, "Stacked body");
		fireEvent.change(screen.getByPlaceholderText("Add a note…"), {
			target: { value: "what does this mean?" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));

		const data = sendInput.mock.calls.map(([, chunk]) => chunk).join("");
		expect(sendInput.mock.calls[0]?.[0]).toBe("daemon-1");
		expect(data).toContain('Shown "Stacked notes"');
		expect(data).toContain("Stacked body");
		expect(data).toContain("what does this mean?");
		expect(onDecision).not.toHaveBeenCalled();
		expect(await screen.findByText("Question sent to show-42")).toBeTruthy();
	});
});
