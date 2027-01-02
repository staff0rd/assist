// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { showsText } from "./showsText";

function shows(html: string, text: string): boolean {
	document.body.innerHTML = `<div contenteditable="true">${html}</div>`;
	return showsText(document.body.firstElementChild as HTMLElement, text);
}

describe("showsText", () => {
	it.each([
		["text split over inline marks", "<p>QUAN<b>TUM</b></p>", "QUANTUM"],
		["lines drawn as blocks", "<p>a</p><p>b</p>", "a\nb"],
		["lines drawn with breaks", "a<br>b<br>", "a\nb"],
		["hard spaces", "<p>a&nbsp; b</p>", "a  b"],
		["invisible padding", "<p>\uFEFFnew\u200B</p>", "new"],
		[
			"an empty field with a placeholder",
			'<p><span contenteditable="false">Search</span><br></p>',
			"",
		],
		[
			"a long text that CodeMirror draws in part",
			'<div>one</div><div class="cm-gap"></div><div>four</div>',
			"one\ntwo\nthree\nfour",
		],
	])("matches %s", (_name, html, text) => {
		expect(shows(html, text)).toBe(true);
	});

	it.each([
		["other text", "<p>old</p>", "new"],
		["text added to what was there", "<p>oldnew</p>", "new"],
		["a lost line break", "<p>ab</p><p>c</p>", "a\nb\nc"],
		["text left in a cleared field", "<p>old</p>", ""],
		[
			"a partly drawn long text that is not the typed one",
			'<div>one</div><div class="cm-gap"></div><div>four</div>',
			"four\none",
		],
	])("rejects %s", (_name, html, text) => {
		expect(shows(html, text)).toBe(false);
	});
});
