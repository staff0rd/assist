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

function select(root: Element, from: string, to: string) {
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
}

function comment(root: Element, from: string, to: string, note: string) {
	select(root, from, to);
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
		expect(screen.getByText("No text changes")).toBeTruthy();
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

describe("PrPreviewPane diff of a GitHub issue edit", () => {
	const issueEdit: PrPreview = {
		requestId: "i1",
		title: "Edit acme/widgets#42: Export",
		kind: "github-issue-edit",
		prNumber: null,
		previousBody:
			"## Background\r\n\r\nTeams export every report by hand.\r\n\r\nAn outdated paragraph.\r\n\r\n## Acceptance criteria\r\n\r\n1. exports work\r\n\r\n## Notes\r\n\r\nKeep the current format.",
		body: "## Background\n\nTeams export every report by script.\n\n## Acceptance criteria\n\n1. exports work\n\n## Notes\n\nKeep the current format.\n\nAdded guidance here.",
	};
	const texts = (container: Element, selector: string) =>
		Array.from(container.querySelectorAll(selector), (el) =>
			el.textContent?.trim(),
		);
	const marks = (container: Element) => ({
		added: texts(container, '[data-change="added"]'),
		removed: texts(container, '[data-change="removed"]'),
		words: texts(container, "del[data-change-word], ins[data-change-word]"),
	});
	const approvedBody = (onDecision: ReturnType<typeof vi.fn>) => {
		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		return onDecision.mock.calls[0][1].body;
	};

	it("marks the text on both sides of the criteria", () => {
		const { container } = open(issueEdit);
		expect(marks(container)).toEqual({
			added: ["Added guidance here."],
			removed: ["An outdated paragraph."],
			words: ["hand", "script"],
		});
		expect(screen.getByText("3 changes")).toBeTruthy();
		expect(screen.getByLabelText("Criterion 1")).toBeTruthy();
	});

	it.each(["Changes", "Result"])(
		"approves only the new text from %s",
		(view) => {
			const { onDecision, press } = open(issueEdit);
			press(view);
			expect(approvedBody(onDecision)).toBe(issueEdit.body);
		},
	);

	it("updates the marks when text is collapsed, and saves no removed text", () => {
		const { container, onDecision, press } = open(issueEdit);
		select(container, "Keep the", "format");
		press("Collapse");

		expect(marks(container)).toEqual({
			added: ["Click to expand", "Added guidance here."],
			removed: ["An outdated paragraph."],
			words: ["hand", "script"],
		});
		expect(screen.getByText("4 changes")).toBeTruthy();
		expect(approvedBody(onDecision)).toBe(
			issueEdit.body.replace(
				"Keep the current format.",
				"<details>\n<summary>Click to expand</summary>\n\nKeep the current format.\n\n</details>",
			),
		);
	});

	it("saves no removed text when a collapsed selection crosses it", () => {
		const { container, onDecision, press } = open(issueEdit);
		select(container, "Teams", "script");
		press("Collapse");
		const body = approvedBody(onDecision);
		expect(body).toContain(
			"</summary>\n\nTeams export every report by script.\n\n</details>",
		);
		expect(body).not.toContain("hand");
	});

	it("offers no Collapse on removed text", () => {
		const { container } = open(issueEdit);
		select(container, "outdated", "paragraph");
		expect(screen.getByRole("button", { name: "Add to review" })).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Collapse" })).toBeNull();
	});

	it("marks the heading and its blank criterion when a criteria section is added in the pane", () => {
		const text = "## Background\n\nTeams export by hand.";
		const { container, press, onDecision } = open({
			...issueEdit,
			previousBody: text,
			body: text,
		});
		expect(screen.getByText("No text changes")).toBeTruthy();
		press("Add acceptance criteria");
		expect(marks(container)).toEqual({
			added: ["Acceptance criteria"],
			removed: [],
			words: [],
		});
		expect(screen.getByText("2 changes")).toBeTruthy();
		expect(approvedBody(onDecision)).toBe(
			`${text}\n\n## Acceptance criteria\n\n1.`,
		);
	});

	it("leaves the criteria out of a quote that crosses them", () => {
		const { container, sentQuotes } = open({
			...issueEdit,
			body: issueEdit.body.replace("exports work", "exports always work"),
		});
		comment(container, "script", "the current", "why");
		const [quote] = sentQuotes();
		expect(quote).toContain("Keep the current");
		expect(quote).not.toMatch(/exports|always|1\./);
	});

	it("quotes and highlights text after the criteria", () => {
		const { container, highlighted, sentQuotes } = open(issueEdit);
		comment(container, "Added", "here", "why");
		expect(highlighted()).toBe("Added guidance here.");
		expect(sentQuotes()).toEqual(["Added guidance here."]);
	});
});

describe("PrPreviewPane diff of a GitHub comment edit", () => {
	const commentEdit: PrPreview = {
		requestId: "c1",
		title: "Amend comment on acme/widgets#7",
		kind: "github-issue-comment",
		prNumber: null,
		previousBody:
			"Fixed in the next release.\r\n\r\nAn outdated paragraph.\r\n\r\nThanks for the report.",
		body: "Fixed in the latest release.\n\nThanks for the report.\n\nAdded guidance here.",
	};

	it("opens on Changes with the replaced comment's text marked", () => {
		const { container } = open(commentEdit);
		const texts = (selector: string) =>
			Array.from(container.querySelectorAll(selector), (el) =>
				el.textContent?.trim(),
			);

		expect(
			screen
				.getByRole("button", { name: "Changes" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		expect(screen.getByText("3 changes")).toBeTruthy();
		expect(texts('[data-change="added"]')).toEqual(["Added guidance here."]);
		expect(texts('[data-change="removed"]')).toEqual([
			"An outdated paragraph.",
		]);
		expect(texts("del[data-change-word]")).toEqual(["next"]);
		expect(texts("ins[data-change-word]")).toEqual(["latest"]);
	});

	it.each(["Changes", "Result"])(
		"approves with no edited text from %s",
		(view) => {
			const { onDecision, press } = open(commentEdit);
			press(view);
			press("Approve");
			expect(onDecision.mock.calls[0][0]).toBe("approve");
			expect(onDecision.mock.calls[0][1]?.body).toBeUndefined();
		},
	);
});
