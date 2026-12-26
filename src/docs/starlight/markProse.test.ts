import { describe, expect, it } from "vitest";
import { markProse } from "./markProse";
import { proseTokens } from "./proseTokens";
import type { MdastNode } from "./toDiffBlocks";

const text = (value: string): MdastNode => ({ type: "text", value });
const code = (value: string): MdastNode => ({ type: "inlineCode", value });
const html = (value: string): MdastNode => ({ type: "html", value });
const link = (url: string, ...children: MdastNode[]): MdastNode => ({
	type: "link",
	url,
	children,
});
const strong = (...children: MdastNode[]): MdastNode => ({
	type: "strong",
	children,
});
const kbd = (chord: string): MdastNode => ({
	type: "textDirective",
	name: "kbd",
	children: [text(chord)],
});

const TAGS: Record<string, [string, string]> = {
	docsDiffIns: ["{+", "+}"],
	delete: ["[-", "-]"],
	strong: ["<strong>", "</strong>"],
};

function show(nodes: MdastNode[] | undefined): string {
	return (nodes ?? [])
		.map((node) => {
			const inner = node.value ?? show(node.children);
			if (node.type === "inlineCode") return `\`${inner}\``;
			if (node.type === "textDirective") return `:${node.name}[${inner}]`;
			if (node.type === "link") return `<a ${node.url}>${inner}</a>`;
			const [open, close] = TAGS[node.type] ?? ["", ""];
			return open + inner + close;
		})
		.join("");
}

const mark = (was: MdastNode[], now: MdastNode[]) =>
	markProse(proseTokens(was, ""), proseTokens(now, ""));

describe("markProse", () => {
	it("marks only the words that differ", () => {
		const marked = mark(
			[text("Click a file to open it.")],
			[text("Click a file to expand it.")],
		);
		expect(show(marked)).toBe("Click a file to [-open-]{+expand+} it.");
		expect(marked?.[1]).toMatchObject({
			data: { hName: "del", hProperties: { className: ["assist-diff-del"] } },
		});
		expect(marked?.[2]).toMatchObject({
			data: { hName: "ins", hProperties: { className: ["assist-diff-ins"] } },
		});
	});

	it("marks nothing when only the line breaks moved", () => {
		expect(mark([text("one\ntwo three")], [text("one two\nthree")])).toBe(
			undefined,
		);
	});

	it("compares inline code and directives as single units", () => {
		const marked = mark(
			[text("Press "), kbd("Enter"), text(" or "), code("assist comment")],
			[text("Press "), kbd("Mod+Enter"), text(" or "), code("assist review")],
		);
		expect(show(marked)).toBe(
			"Press [-:kbd[Enter]-]{+:kbd[Mod+Enter]+} or [-<code>assist comment</code>-]{+`assist review`+}",
		);
	});

	it("keeps unchanged directives and code beside a mark untouched", () => {
		const key = kbd("Enter");
		const marked = mark(
			[text("Press "), kbd("Enter"), text(" now")],
			[text("Press "), key, text(" later")],
		);
		expect(show(marked)).toBe("Press :kbd[Enter] [-now-]{+later+}");
		expect(marked?.[1]).toBe(key);
	});

	it("marks inside a link or bold text whose other words stay", () => {
		const marked = mark(
			[link("/guide", text("the old guide")), strong(text("bold words"))],
			[link("/guide", text("the new guide")), strong(text("bold terms"))],
		);
		expect(show(marked)).toBe(
			"<a /guide>the [-old-]{+new+} guide</a><strong>bold [-words-]{+terms+}</strong>",
		);
	});

	it("marks a link whose target changed as a whole", () => {
		const marked = mark(
			[text("See "), link("/a", text("here"))],
			[text("See "), link("/b", text("here"))],
		);
		expect(show(marked)).toBe("See [-<a /a>here</a>-]{+<a /b>here</a>+}");
	});

	it("keeps an inline HTML element and its tags in one mark", () => {
		const marked = mark(
			[text("a "), html("<b>"), text("x"), html("</b>"), text(" c")],
			[text("a "), html("<b>"), text("y"), html("</b>"), text(" c")],
		);
		expect(show(marked)).toBe("a [-<b>x</b>-]{+<b>y</b>+} c");
	});

	it("escapes removed text, which is put back as HTML", () => {
		expect(show(mark([text("a <b")], [text("a c")]))).toContain("&lt;b");
	});
});
