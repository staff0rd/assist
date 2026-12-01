import { describe, expect, it } from "vitest";
import { escapeCriterionText } from "./escapeCriterionText";
import { unescapeCriterionText } from "./unescapeCriterionText";

const tick = "`";

describe("criterion escaping inside code spans", () => {
	it("leaves `Map<string>` unchanged both ways", () => {
		expect(escapeCriterionText("`Map<string>`")).toBe("`Map<string>`");
		expect(unescapeCriterionText("`Map<string>`")).toBe("`Map<string>`");
	});

	it("escapes only the plain < when code and prose are mixed", () => {
		const typed = "<a> then `x<y` then <b> and ``c<`d``";
		const written = String.raw`\<a> then ${tick}x<y${tick} then \<b> and ${tick}${tick}c<${tick}d${tick}${tick}`;
		expect(escapeCriterionText(typed)).toBe(written);
		expect(unescapeCriterionText(written)).toBe(typed);
	});

	it(
		String.raw`does not treat \< inside a multi-backtick span as an escape`,
		() => {
			expect(
				unescapeCriterionText(String.raw`${tick}${tick}a\<b${tick}${tick} \<c`),
			).toBe(String.raw`${tick}${tick}a\<b${tick}${tick} <c`);
		},
	);

	it("treats an unterminated backtick as prose", () => {
		const typed = "start ` <x> and <y>";
		const written = String.raw`start ${tick} \<x> and \<y>`;
		expect(escapeCriterionText(typed)).toBe(written);
		expect(unescapeCriterionText(written)).toBe(typed);
		expect(escapeCriterionText(unescapeCriterionText(written))).toBe(written);
	});
});
