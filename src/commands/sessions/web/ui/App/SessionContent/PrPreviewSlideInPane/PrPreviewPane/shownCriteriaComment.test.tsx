// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SessionInfo } from "../../../../types";
import { PrPreviewPane } from "../PrPreviewPane";

afterEach(() => {
	cleanup();
	document.getSelection()?.removeAllRanges();
});

const issueBody = (...criteria: string[]) =>
	["## Acceptance criteria", "", ...criteria.map((c) => `1. ${c}`)].join("\n");

function open() {
	const sendInput = vi.fn();
	render(
		<PrPreviewPane
			preview={{
				requestId: "i1",
				title: "Edit acme/widgets#42: Export",
				kind: "github-issue-edit",
				prNumber: null,
				previousBody: issueBody(
					"Files are emailed",
					"Logs are archived",
					"Totals are rounded",
					"Reports have an Export button",
				),
				body: issueBody("Reports have an Import button"),
			}}
			onDecision={vi.fn()}
			session={{ id: "s1", name: "one", status: "waiting" } as SessionInfo}
			sendInput={sendInput}
		/>,
	);
	return sendInput;
}

type Point = [text: string, offset: number];

function select(from: Point, to: Point): Element {
	const [anchor, focus] = [from, to].map(([text, offset]) => ({
		element: screen.getByText(text),
		offset,
	}));
	document
		.getSelection()
		?.setBaseAndExtent(
			anchor.element.firstChild as Node,
			anchor.offset,
			focus.element.firstChild as Node,
			focus.offset,
		);
	let clicked: Element = anchor.element;
	while (!clicked.contains(focus.element))
		clicked = clicked.parentElement as Element;
	return clicked;
}

const drag = (from: Point, to: Point) => fireEvent.click(select(from, to));

const note = () => screen.queryByPlaceholderText("Add a note…");

function send(sendInput: ReturnType<typeof open>): string {
	fireEvent.change(note() as HTMLElement, { target: { value: "why" } });
	fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));
	return sendInput.mock.calls[0][1].replaceAll("\r", "\n");
}

const first: Point = ["Files are emailed", 6];
const third: Point = ["Totals are rounded", 6];

describe("comments on criteria shown as text", () => {
	it.each([
		["down", first, third],
		["up", third, first],
	])(
		"quotes each removed criterion dragged across, going %s",
		(_, from, to) => {
			const sendInput = open();
			drag(from, to);
			expect(send(sendInput)).toContain(
				"On acceptance criteria 1 (removed), 2 (removed) and 3 (removed):\n\n> are emailed\n> Logs are archived\n> Totals\n\nwhy",
			);
		},
	);

	it("covers a removed and a reworded criterion without editing", () => {
		const sendInput = open();
		drag(third, ["Import", 6]);
		expect(screen.queryByLabelText("Criterion 1")).toBeNull();
		expect(send(sendInput)).toContain(
			"On acceptance criteria 3 (removed) and 1:\n\n> are rounded\n> Reports have an Import\n\nwhy",
		);
	});

	it("names one criterion when the drag stays inside it", () => {
		const sendInput = open();
		drag(first, ["Files are emailed", 9]);
		expect(send(sendInput)).toContain(
			"On acceptance criterion 1 (removed):\n\n> are\n\nwhy",
		);
	});

	it("ignores an old selection when Restore or a criterion is clicked", () => {
		open();
		select(first, third);
		fireEvent.click(
			screen.getByRole("button", { name: "Restore criterion 2" }),
		);
		expect(note()).toBeNull();
		expect(screen.getByDisplayValue("Logs are archived")).toBeTruthy();
		select(first, third);
		fireEvent.click(screen.getByText("Import"));
		expect(note()).toBeNull();
		expect(
			screen.getByDisplayValue("Reports have an Import button"),
		).toBeTruthy();
	});
});
