import { describe, expect, it } from "vitest";
import { findCalloutProblems } from "./findCalloutProblems";

function check(...lines: string[]) {
	return findCalloutProblems([{ source: "page.md", body: lines.join("\n") }]);
}

const none = { unclosed: [], trailingText: [] };

describe("findCalloutProblems", () => {
	it.each([
		["plain", [":::note", "a", ":::"]],
		["titled", [":::note[Title]", "a", ":::"]],
		["with attributes", [':::note[Title]{icon="star"}', "a", ":::"]],
		["closed by a longer line", [":::note", "a", "::::"]],
		["closed with trailing spaces", [":::note", "a", ":::  "]],
		["nested", ["::::note", ":::tip", "a", ":::", "b", "::::"]],
		["in a list item", ["- x", "", "  :::note", "  a", "  :::"]],
		["in a nested list", ["- x", "  - y", "", "    :::note", "    :::"]],
		["in a quote", ["> :::note", "> a", "> :::"]],
		["with CRLF line endings", [":::note\r", "a\r", ":::\r", ""]],
	])("passes a box that is %s", (_, lines) => {
		expect(check(...lines)).toEqual(none);
	});

	it.each([
		["a fence", ["```md", ":::note", "::: text", "```"]],
		["a tilde fence", ["~~~", ":::note", "```", "~~~"]],
		["a longer fence", ["````", "```", ":::note", "```", "````"]],
		["a fence in a list", ["- x", "  ```", "  :::note", "  ```"]],
		["indented code", ["a", "", "    :::note"]],
	])("ignores ::: inside %s", (_, lines) => {
		expect(check(...lines)).toEqual(none);
	});

	it("names the line that opens a box that is never closed", () => {
		expect(check("a", "", ":::caution", "b")).toEqual({
			unclosed: ["page.md:3"],
			trailingText: [],
		});
	});

	it("does not take a ::: inside a code block as the closing line", () => {
		expect(check(":::note", "```", ":::", "```").unclosed).toEqual([
			"page.md:1",
		]);
	});

	it("names the unclosed box rather than a closed one after it", () => {
		expect(check(":::note", "a", "", ":::tip", "b", ":::").unclosed).toEqual([
			"page.md:1",
		]);
	});

	it("names an outer box that its inner box's closing line ends early", () => {
		expect(check(":::note", ":::tip", "a", ":::", "b", ":::").unclosed).toEqual(
			["page.md:1"],
		);
	});

	it("names an inner box that is ended by its outer box", () => {
		expect(check(":::note", "::::tip", "a", ":::").unclosed).toEqual([
			"page.md:2",
		]);
	});

	it("does not close a box at a shorter line", () => {
		expect(check("::::note", "a", ":::").unclosed).toEqual(["page.md:1"]);
	});

	it("names only the closing line when it has text after it", () => {
		expect(check(":::caution", "a", "", "::: On macOS, run:")).toEqual({
			unclosed: [],
			trailingText: ["page.md:4 ::: On macOS, run:"],
		});
	});
});
