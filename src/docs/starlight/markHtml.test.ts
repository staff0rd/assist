import { describe, expect, it } from "vitest";
import { markHtml } from "./markHtml";

const del = (html: string) => `<del class="assist-diff-del">${html}</del>`;
const ins = (html: string) => `<ins class="assist-diff-ins">${html}</ins>`;
const icon =
	'<svg viewBox="0 0 24 24"><circle r="9"></circle><path d="M3 12" /></svg>';

describe("markHtml", () => {
	it("marks changed words in each block and leaves the tags as they were", () => {
		expect(
			markHtml(
				'\n<h3 id="a">Phone</h3>\n<p class="b">Read diffs now</p>\n',
				'\n<h3 id="a">Phone</h3>\n<p class="b">Read changes now</p>\n',
			),
		).toBe(
			`\n<h3 id="a">Phone</h3>\n<p class="b">Read ${del("diffs")}${ins("changes")} now</p>\n`,
		);
	});

	it("marks inside an inline element beside an untouched icon", () => {
		expect(
			markHtml(
				`<span class="label">${icon}Firefox extension</span>`,
				`<span class="label">${icon}Browser extension</span>`,
			),
		).toBe(
			`<span class="label">${icon}${del("Firefox")}${ins("Browser")} extension</span>`,
		);
	});

	it("marks a link whose target changed as a whole", () => {
		expect(markHtml('<a href="a/">More</a>', '<a href="b/">More</a>')).toBe(
			del('<a href="a/">More</a>') + ins('<a href="b/">More</a>'),
		);
	});

	it("keeps an entity in one mark", () => {
		expect(markHtml("<p>a &lt; b</p>", "<p>a &amp; b</p>")).toBe(
			`<p>a ${del("&lt;")}${ins("&amp;")} b</p>`,
		);
	});

	it("marks nothing when only spaces moved", () => {
		expect(markHtml("<p>one\ntwo</p>\n", "<p>one two</p>")).toBeUndefined();
	});
});
