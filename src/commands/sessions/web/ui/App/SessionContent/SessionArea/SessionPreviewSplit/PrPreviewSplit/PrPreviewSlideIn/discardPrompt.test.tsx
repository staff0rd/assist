// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../../../../shared/SessionInfoBase";
import {
	loadPersistedComments,
	savePersistedComments,
} from "../../../../PrPreviewSlideInPane/PrPreviewPane/PersistedComment";
import { TabbedPreviewPane } from "./TabbedPreviewPane";

const ask: PrPreview = {
	requestId: "ask-1",
	title: "Plan",
	body: "Ship behind the flag",
	prNumber: null,
	kind: "ask",
};
const check: PrPreview = {
	...ask,
	requestId: "check-1",
	title: "Export works",
	body: JSON.stringify({ title: "Export works", steps: ["Look"] }),
	kind: "check",
};
const question: PrPreview = {
	...ask,
	requestId: "question-1",
	title: "Storage",
	body: JSON.stringify({
		questions: [
			{
				question: "Where?",
				header: "Storage",
				multiSelect: false,
				options: [
					{ label: "Disk", description: "Local" },
					{ label: "Bucket", description: "Remote" },
				],
			},
		],
	}),
	kind: "question",
};
const highLevel: PrPreview = {
	...ask,
	requestId: "hl-1",
	title: "Review",
	body: JSON.stringify({
		checks: [],
		progress: {
			items: [],
			reviewComments: [
				{
					path: "a.ts",
					startLine: 1,
					endLine: 1,
					quote: "x",
					note: "rename this",
				},
			],
		},
	}),
	kind: "high-level-review",
};

const comment = { quote: "Ship", note: "when?", start: 0, end: 4 };
const closed = expect.objectContaining({ dismissed: true });

beforeEach(() => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => ({
			ok: true,
			status: 200,
			json: async () => ({ rules: [] }),
		})),
	);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
});

function Pane({
	previews,
	onDecision,
}: {
	previews: PrPreview[];
	onDecision: () => void;
}) {
	const [selectedId, setSelectedId] = useState(previews[0]?.requestId);
	const preview = previews.find((p) => p.requestId === selectedId);
	if (!preview) return null;
	return (
		<TabbedPreviewPane
			preview={preview}
			tabs={
				previews.length > 1
					? {
							previews,
							selectedId,
							onSelect: setSelectedId,
							markerOf: () => undefined,
						}
					: undefined
			}
			onDecision={onDecision}
		/>
	);
}

function open(...previews: PrPreview[]) {
	const onDecision = vi.fn();
	render(<Pane previews={previews} onDecision={onDecision} />);
	return onDecision;
}

const press = (name: string) =>
	fireEvent.click(screen.getByRole("button", { name }));
const closeFromHeader = () => press("Close without deciding");
const prompt = () => screen.queryByText(/^Close and discard/)?.textContent;
const typeNote = (value: string) =>
	fireEvent.change(screen.getByRole("textbox", { name: "Note" }), {
		target: { value },
	});

describe("discard prompt", () => {
	it("asks before discarding queued comments, and keeps them on Keep open", () => {
		savePersistedComments("ask-1", [comment, { ...comment, note: "how?" }]);
		const onDecision = open(ask);

		closeFromHeader();

		expect(prompt()).toBe("Close and discard 2 comments?");
		press("Keep open");
		expect(prompt()).toBeUndefined();
		expect(onDecision).not.toHaveBeenCalled();
		expect(loadPersistedComments("ask-1")).toHaveLength(2);
	});

	it("closes and drops the comments on Discard and close", () => {
		savePersistedComments("ask-1", [comment]);
		const onDecision = open(ask);

		closeFromHeader();
		expect(prompt()).toBe("Close and discard 1 comment?");
		press("Discard and close");

		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"ask-1",
			"reject",
			closed,
		);
		expect(loadPersistedComments("ask-1")).toEqual([]);
	});

	it("asks for a typed check note but not for a blank one", () => {
		const onDecision = open(check);

		typeNote("it failed");
		closeFromHeader();
		expect(prompt()).toBe("Close and discard your note?");
		press("Keep open");

		typeNote("  ");
		closeFromHeader();
		expect(prompt()).toBeUndefined();
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"check-1",
			"reject",
			closed,
		);
	});

	it("asks for a typed question answer", () => {
		const onDecision = open(question);

		fireEvent.click(screen.getByRole("radio", { name: /Other/ }));
		fireEvent.change(screen.getByRole("textbox"), {
			target: { value: "Tape" },
		});
		closeFromHeader();

		expect(prompt()).toBe("Close and discard your typed answer?");
		expect(onDecision).not.toHaveBeenCalled();
	});

	it("never asks for a high-level review with queued comments", () => {
		const onDecision = open(highLevel);
		expect(screen.getByText("rename this")).toBeTruthy();

		closeFromHeader();

		expect(prompt()).toBeUndefined();
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"hl-1",
			"reject",
			closed,
		);
	});
});

describe("discard prompt from a tab", () => {
	it("asks in place for the selected tab's typed note", () => {
		const onDecision = open(check, ask);

		typeNote("it failed");
		press("Close Export works");

		expect(prompt()).toBe("Close and discard your note?");
		expect(onDecision).not.toHaveBeenCalled();
	});

	it("selects a background tab with comments and asks there", () => {
		savePersistedComments("ask-1", [comment]);
		const onDecision = open(check, ask);

		press("Close Plan");

		expect(prompt()).toBe("Close and discard 1 comment?");
		expect(
			screen.getByRole("tab", { name: /Plan/ }).getAttribute("aria-selected"),
		).toBe("true");
		press("Discard and close");
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"ask-1",
			"reject",
			closed,
		);
	});

	it("closes a background tab at once when it has nothing unsent", () => {
		const onDecision = open(check, ask);

		typeNote("still typing");
		press("Close Plan");

		expect(prompt()).toBeUndefined();
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"ask-1",
			"reject",
			closed,
		);
		expect(screen.getByDisplayValue("still typing")).toBeTruthy();
	});

	it.each([
		["selected", [highLevel, check]],
		["background", [check, highLevel]],
	])("never asks for a %s high-level review", (_, previews) => {
		const onDecision = open(...previews);

		press("Close Review");

		expect(prompt()).toBeUndefined();
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"hl-1",
			"reject",
			closed,
		);
	});

	it("drops the prompt when another tab is selected", () => {
		savePersistedComments("ask-1", [comment]);
		open(ask, check);
		closeFromHeader();

		fireEvent.click(screen.getByRole("tab", { name: /Export works/ }));
		fireEvent.click(screen.getByRole("tab", { name: /Plan/ }));

		expect(prompt()).toBeUndefined();
	});
});
