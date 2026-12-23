// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDesignTheme } from "../../../../../../designSystem/createDesignTheme";
import type { TranscriptMessage } from "../../../../../../types";
import { TranscriptPane } from "../../TranscriptPane";

const scrollIntoView = vi.fn();

beforeEach(() => {
	Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
	cleanup();
	scrollIntoView.mockReset();
});

const messagesWith = (summary: string): TranscriptMessage[] => [
	{ role: "user", text: "first", uuid: "u1" },
	{ role: "compaction", text: summary },
	{ role: "assistant", text: "carrying on" },
];

const summary = "This session is being continued.\n\nFix the **stale cache**.";

function pane(
	term = "",
	messages = messagesWith(summary),
	density: "desktop" | "touch" = "desktop",
) {
	return (
		<ThemeProvider theme={createDesignTheme("dark", density)}>
			<TranscriptPane
				messages={messages}
				loading={false}
				term={term}
				onRewind={vi.fn()}
			/>
		</ThemeProvider>
	);
}

const divider = () =>
	screen.getByRole("button", { name: "Conversation compacted" });
const isOpen = () => divider().getAttribute("aria-expanded") === "true";

describe("CompactionRow", () => {
	it("starts collapsed, with the summary hidden", () => {
		render(pane());

		expect(isOpen()).toBe(false);
		expect(screen.queryByText(/being continued/)).toBeNull();
	});

	it("opens to rendered markdown and closes again", () => {
		render(pane());

		fireEvent.click(divider());
		expect(isOpen()).toBe(true);
		expect(screen.getByText("stale cache").tagName).toBe("STRONG");

		fireEvent.click(divider());
		expect(isOpen()).toBe(false);
		expect(screen.queryByText("stale cache")).toBeNull();
	});

	it("is a native button, so Enter and Space toggle it", () => {
		render(pane());

		expect(divider().tagName).toBe("BUTTON");
	});

	it("shows no User label or rewind action when open", () => {
		render(pane("", messagesWith(summary).slice(1)));
		fireEvent.click(divider());

		expect(screen.queryByText("User")).toBeNull();
		expect(
			screen.queryByRole("button", {
				name: "Delete message and everything after it",
			}),
		).toBeNull();
	});

	it("opens on a search match, marked and scrolled into view", () => {
		render(pane("STALE"));

		expect(isOpen()).toBe(true);
		const mark = document.querySelector("mark");
		expect(mark?.textContent).toBe("stale");
		expect(scrollIntoView.mock.contexts[0]).toBe(mark);
	});

	it("stays collapsed when the search matches elsewhere", () => {
		render(pane("carrying"));

		expect(isOpen()).toBe(false);
	});

	it("opens for a match in a later search after being closed", () => {
		const { rerender } = render(pane("stale"));
		fireEvent.click(divider());
		expect(isOpen()).toBe(false);

		rerender(pane("continued"));
		expect(isOpen()).toBe(true);
	});

	it("does not carry an opened summary over to another transcript", () => {
		const { rerender } = render(pane());
		fireEvent.click(divider());

		rerender(pane("", messagesWith(`${summary} Another session.`)));
		expect(isOpen()).toBe(false);
	});

	it("mutes the summary text and keeps its headings bright", () => {
		render(pane("", messagesWith("1. Pending Tasks:\n   Run it.")));
		fireEvent.click(divider());
		const { text } = createDesignTheme("dark").palette;
		const probe = (color: string) => {
			const el = document.createElement("i");
			el.style.color = color;
			return el.style.color;
		};

		expect(getComputedStyle(screen.getByText("Run it.")).color).toBe(
			probe(text.secondary),
		);
		expect(getComputedStyle(screen.getByText("1. Pending Tasks")).color).toBe(
			probe(text.primary),
		);
	});

	it.each([
		["desktop", "30px"],
		["touch", "48px"],
	] as const)(
		"takes its %s height from the design system",
		(density, height) => {
			render(pane("", undefined, density));

			expect(getComputedStyle(divider()).minHeight).toBe(height);
		},
	);
});
