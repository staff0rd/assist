import { describe, expect, it } from "vitest";
import { escapeCriterionText } from "./escapeCriterionText";
import { unescapeCriterionText } from "./unescapeCriterionText";

describe("escapeCriterionText", () => {
	it("escapes < outside code spans", () => {
		expect(escapeCriterionText("<<this format>>")).toBe(
			String.raw`\<\<this format>>`,
		);
	});

	it("leaves text without < unchanged", () => {
		expect(escapeCriterionText("plain **bold** [link](url) > x")).toBe(
			"plain **bold** [link](url) > x",
		);
	});

	it("leaves < inside code spans unescaped", () => {
		expect(escapeCriterionText("use `Map<string>` not <T>")).toBe(
			"use `Map<string>` not \\<T>",
		);
	});

	it("matches code spans by backtick run length", () => {
		expect(escapeCriterionText("``a ` <b>`` <c>")).toBe("``a ` <b>`` \\<c>");
	});

	it("escapes after an unclosed backtick", () => {
		expect(escapeCriterionText("a ` <b>")).toBe("a ` \\<b>");
	});
});

describe("unescapeCriterionText", () => {
	it("unescapes escaped < outside code spans", () => {
		expect(unescapeCriterionText(String.raw`\<\<this format>>`)).toBe(
			"<<this format>>",
		);
	});

	it("leaves escaped < inside code spans", () => {
		expect(unescapeCriterionText("`a\\<b` \\<c")).toBe("`a\\<b` <c");
	});

	it("round trips escaped text byte-for-byte", () => {
		for (const source of [
			String.raw`\<\<this format>>`,
			"`Map<string>` and \\<b>",
			"no angle brackets",
		]) {
			expect(escapeCriterionText(unescapeCriterionText(source))).toBe(source);
		}
	});
});

describe("unescapeCriterionText with escaped >", () => {
	it("unescapes escaped > outside code spans", () => {
		expect(unescapeCriterionText(String.raw`\<\<a\>\> ${"`b\\>`"}`)).toBe(
			"<<a>> `b\\>`",
		);
	});
});
