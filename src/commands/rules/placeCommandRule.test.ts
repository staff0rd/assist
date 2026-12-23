import { describe, expect, it } from "vitest";
import { placeCommandRule } from "./placeCommandRule";

function placed(content: string, after: string) {
	const result = placeCommandRule(content, after, "Rule");
	if (!result.ok) throw new Error(result.error);
	return result.placement.content;
}

describe("placeCommandRule", () => {
	it.each([
		["a paragraph", "One\n\nTwo\n", "One", "One\n\nRule\n\nTwo\n"],
		["the last line", "One\n\nTwo\n", "Two", "One\n\nTwo\n\nRule\n"],
		["a last line without a newline", "One", "One", "One\n\nRule"],
		["a heading", "## H\nText\n", "## H", "## H\n\nRule\n\nText\n"],
		["a bullet", "- a\n- b\n", "- a", "- a\n- Rule\n- b\n"],
		[
			"a nested bullet",
			"- a\n  * b\n- c\n",
			"* b",
			"- a\n  * b\n  * Rule\n- c\n",
		],
		["a numbered step", "1. a\n2. b\n", "1. a", "1. a\n\n   Rule\n\n2. b\n"],
		[
			"a closed code block",
			"~~~\nx\n~~~\n\nEnd\n",
			"End",
			"~~~\nx\n~~~\n\nEnd\n\nRule\n",
		],
		["a CRLF line", "- a\r\n- b\r\n", "- a", "- a\r\n- Rule\r\n- b\r\n"],
		[
			"a CRLF paragraph",
			"One\r\n\r\nTwo\r\n",
			"One",
			"One\r\n\r\nRule\r\n\r\nTwo\r\n",
		],
	])("inserts after %s", (_, content, after, expected) => {
		expect(placed(content, after)).toBe(expected);
	});

	it.each([
		["an absent line", "One\n", "Three", "no line contains"],
		["an ambiguous line", "One a\n\nOne b\n", "One", "matches 2 lines (1, 3)"],
		[
			"frontmatter",
			"---\ndescription: x\n---\n",
			"description",
			"the frontmatter",
		],
		["a code block", "````\n```\nrun\n````\n", "run", "a code block"],
		["a wrapped paragraph", "One\ntwo\n", "One", "continues below"],
		["a wrapped bullet", "- One\n  two\n", "One", "continues below"],
		["a bullet with children", "- One\n  - two\n", "One", "continues below"],
		[
			"a bullet with a later paragraph",
			"- One\n\n  two\n",
			"One",
			"continues below",
		],
	])("refuses %s", (_, content, after, error) => {
		expect(placeCommandRule(content, after, "Rule")).toEqual({
			ok: false,
			error: expect.stringContaining(error),
		});
	});
});
