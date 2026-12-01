// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { PrPreviewPane } from "./PrPreviewPane";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

function issuePreview(selected: string | null): PrPreview {
	return {
		requestId: "r1",
		title: "Crash on load",
		body: "Details",
		prNumber: null,
		kind: "github-issue",
		metadata: [{ label: "Repository", value: "acme/widgets" }],
		issueTypes: { options: ["Epic", "Story", "Subtask"], selected },
	};
}

function typeSelect() {
	return screen.getByRole("combobox", { name: "Type" });
}

function pick(name: string) {
	fireEvent.mouseDown(typeSelect());
	fireEvent.click(
		within(screen.getByRole("listbox")).getByRole("option", { name }),
	);
}

function approve() {
	fireEvent.click(screen.getByRole("button", { name: "Approve" }));
}

describe("issue preview Type select", () => {
	it("is prefilled with the type from --type", () => {
		render(
			<PrPreviewPane preview={issuePreview("Story")} onDecision={vi.fn()} />,
		);

		expect(typeSelect().textContent).toBe("Story");
	});

	it("lists the owner's issue types and a no-type option", () => {
		render(<PrPreviewPane preview={issuePreview(null)} onDecision={vi.fn()} />);

		fireEvent.mouseDown(typeSelect());

		expect(
			within(screen.getByRole("listbox"))
				.getAllByRole("option")
				.map((option) => option.textContent),
		).toEqual(["No type", "Epic", "Story", "Subtask"]);
	});

	it("approves with the type picked in the pane", () => {
		const onDecision = vi.fn();
		render(
			<PrPreviewPane preview={issuePreview(null)} onDecision={onDecision} />,
		);

		pick("Subtask");
		approve();

		expect(onDecision).toHaveBeenCalledWith(
			"approve",
			expect.objectContaining({ issueType: "Subtask" }),
		);
	});

	it("approves with no type when the reviewer clears it", () => {
		const onDecision = vi.fn();
		render(
			<PrPreviewPane preview={issuePreview("Epic")} onDecision={onDecision} />,
		);

		pick("No type");
		approve();

		expect(onDecision).toHaveBeenCalledWith(
			"approve",
			expect.objectContaining({ issueType: null }),
		);
	});

	it("shows no select and sends no type when the preview lists no types", () => {
		const onDecision = vi.fn();
		const { issueTypes: _, ...preview } = issuePreview(null);
		render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

		expect(screen.queryByRole("combobox", { name: "Type" })).toBeNull();
		approve();
		expect(onDecision.mock.calls[0][1]).not.toHaveProperty("issueType");
	});
});
