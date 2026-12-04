// @vitest-environment jsdom
import { marked } from "marked";
import { describe, expect, it } from "vitest";
import { commentLocation } from "./commentLocation";

const BATCH = [
	"**Type:** Subtask · **Project:** Member Experience",
	"",
	"## [#830 Story 830](https://github.com/acme/widgets/issues/830)",
	"",
	"1. Test AC",
	"2. Deploy",
	"",
	"## [#1355 Story 1355](https://github.com/acme/widgets/issues/1355)",
	"",
	"9. Implement",
	"",
	"10. Test AC · labelled qa",
	"",
	"    Check every criterion",
].join("\n");

function render(markdown: string): HTMLElement {
	const content = document.createElement("div");
	content.innerHTML = marked.parse(markdown, { async: false });
	return content;
}

function textOf(content: HTMLElement, selector: string, text: string): Node {
	const el = [...content.querySelectorAll(selector)].find((e) =>
		e.textContent?.includes(text),
	);
	if (!el) throw new Error(`no ${selector} containing ${text}`);
	const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	for (let node = walker.nextNode(); node; node = walker.nextNode())
		if (node.textContent?.includes(text)) return node;
	throw new Error(`no text node ${text}`);
}

describe("commentLocation", () => {
	const content = render(BATCH);

	it("names the numbered item and its heading when titles repeat", () => {
		expect(commentLocation(content, textOf(content, "li", "Test AC · "))).toBe(
			'list item "10. Test AC · labelled qa" under heading "#1355 Story 1355"',
		);
		const first = content.querySelector("li") as Element;
		expect(commentLocation(content, first.firstChild as Node)).toBe(
			'list item "1. Test AC" under heading "#830 Story 830"',
		);
	});

	it("attributes an item's indented body to that item", () => {
		expect(commentLocation(content, textOf(content, "li", "Check every"))).toBe(
			'list item "10. Test AC · labelled qa" under heading "#1355 Story 1355"',
		);
	});

	it("names a heading a comment was left on", () => {
		expect(commentLocation(content, textOf(content, "h2", "#1355"))).toBe(
			'heading "#1355 Story 1355"',
		);
	});

	it("names the paragraph of text before any heading", () => {
		expect(commentLocation(content, textOf(content, "p", "Subtask"))).toBe(
			'paragraph "Type: Subtask · Project: Member Experience"',
		);
	});
});
