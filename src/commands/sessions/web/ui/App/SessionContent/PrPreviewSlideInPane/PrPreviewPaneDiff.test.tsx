// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { PrPreviewPane } from "./PrPreviewPane";

const preview: PrPreview = {
	requestId: "r1",
	title: "Change shared rule: Roles",
	kind: "rule",
	prNumber: null,
	previousBody:
		"**Title:** Roles\n\nTest every page as each role before release.\n\nAn outdated closing paragraph.",
	body: "**Title:** Roles\n\nTest every page as one role before release.\n\n- Newly written guidance",
};

const caretDoc = document as unknown as Record<string, unknown>;
const scrolled = vi.fn();

beforeEach(() => {
	const rect = { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 };
	Range.prototype.getBoundingClientRect = () => rect as DOMRect;
	Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
		scrolled(this.textContent);
	};
});

afterEach(() => {
	cleanup();
	scrolled.mockReset();
	localStorage.clear();
	delete caretDoc.caretRangeFromPoint;
	delete caretDoc.elementFromPoint;
});

function textPoint(root: Element, text: string, atEnd: boolean) {
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	while (walker.nextNode()) {
		const node = walker.currentNode as Text;
		const at = node.data.indexOf(text);
		if (at !== -1) return { node, offset: atEnd ? at + text.length : at };
	}
	throw new Error(`text not found: ${text}`);
}

function comment(root: Element, from: string, to: string, note: string) {
	const points = [textPoint(root, from, false), textPoint(root, to, true)];
	const carets = points.map(({ node, offset }) => {
		const range = document.createRange();
		range.setStart(node, offset);
		return range;
	});
	caretDoc.elementFromPoint = () => points[0].node.parentElement;
	caretDoc.caretRangeFromPoint = (x: number) => carets[x];
	const target = root.querySelector(".markdown") as Element;
	fireEvent.mouseDown(target, { clientX: 0, clientY: 0 });
	act(() => {
		globalThis.dispatchEvent(
			new MouseEvent("mouseup", { clientX: 1, clientY: 0 }),
		);
	});
	fireEvent.change(screen.getByPlaceholderText("Add a note…"), {
		target: { value: note },
	});
	fireEvent.click(screen.getByRole("button", { name: "Add to review" }));
}

function open(shown = preview) {
	const onDecision = vi.fn();
	const { container, unmount } = render(
		<PrPreviewPane preview={shown} onDecision={onDecision} />,
	);
	const highlighted = () =>
		Array.from(
			container.querySelectorAll("mark.pr-comment"),
			(mark) => mark.textContent,
		).join("");
	const sentQuotes = () => {
		fireEvent.click(screen.getByRole("button", { name: /Request changes/ }));
		return onDecision.mock.calls[0][1].comments.map(
			(c: { quote: string }) => c.quote,
		);
	};
	const press = (name: string) =>
		fireEvent.click(screen.getByRole("button", { name }));
	return { container, onDecision, highlighted, sentQuotes, press, unmount };
}

const hidden = (el: Element | null) =>
	el !== null && getComputedStyle(el).display === "none";

describe("PrPreviewPane diff", () => {
	it("opens on Changes and steps through each change, wrapping round", () => {
		const { container, press } = open();
		const current = () =>
			container.querySelector("[data-change-current]")?.textContent;

		expect(
			screen
				.getByRole("button", { name: "Changes" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		expect(screen.getByText("3 changes")).toBeTruthy();
		press("Next change");
		expect(screen.getByText("Change 1 of 3")).toBeTruthy();
		expect(current()).toContain("Test every page as");
		press("Previous change");
		expect(screen.getByText("Change 3 of 3")).toBeTruthy();
		expect(scrolled).toHaveBeenLastCalledWith(current());
		press("Next change");
		expect(screen.getByText("Change 1 of 3")).toBeTruthy();
	});

	it("hides removed text and the change buttons on Result", () => {
		const { container, press } = open();
		const word = container.querySelector("del[data-change-word]");
		const block = container.querySelector('[data-change="removed"]');
		expect(word?.textContent).toBe("each");
		expect(block?.textContent).toBe("An outdated closing paragraph.");
		expect(hidden(word) || hidden(block)).toBe(false);

		press("Result");

		expect(hidden(word) && hidden(block)).toBe(true);
		expect(screen.getByText("What will be saved")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Next change" })).toBeNull();
	});

	it("quotes the current text for a selection that crosses a reworded word", () => {
		const { container, highlighted, sentQuotes } = open();
		comment(container, "Test every", "before release", "why");
		expect(highlighted()).toBe(
			"Test every page as eachone role before release.",
		);
		expect(sentQuotes()).toEqual([
			"Test every page as one role before release.",
		]);
	});

	it("quotes removed text when only that is selected", () => {
		const { container, highlighted, sentQuotes } = open();
		comment(container, "outdated", "closing", "keep this");
		expect(highlighted()).toBe("outdated closing");
		expect(sentQuotes()).toEqual(["outdated closing"]);
	});

	it("keeps a comment on the same text when the view is switched", () => {
		const { container, highlighted, press, sentQuotes } = open();
		press("Result");
		comment(container, "Newly", "guidance", "nice");
		expect(highlighted()).toBe("Newly written guidance");
		press("Changes");
		expect(highlighted()).toBe("Newly written guidance");
		expect(sentQuotes()).toEqual(["Newly written guidance"]);
	});

	it("carries unsent comments over to a revised diff", () => {
		const first = open();
		comment(first.container, "page as", "role before", "a");
		comment(first.container, "outdated", "closing", "b");
		first.unmount();

		const revised = open({
			...preview,
			requestId: "r2",
			supersedes: "r1",
			body: `Opening words.\n\n${preview.body}`,
		});
		expect(revised.highlighted()).toBe(
			"page as eachone role beforeoutdated closing",
		);
	});

	it("says so when the text is unchanged", () => {
		open({ ...preview, previousBody: preview.body });
		expect(screen.getByText("No changes")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Next change" })).toBeNull();
	});

	it("shows no bar or marks when there is no old text", () => {
		const { container } = open({ ...preview, previousBody: undefined });
		expect(screen.queryByRole("button", { name: "Result" })).toBeNull();
		expect(
			container.querySelector("[data-change], [data-diff-view], ins, del"),
		).toBeNull();
	});
});
