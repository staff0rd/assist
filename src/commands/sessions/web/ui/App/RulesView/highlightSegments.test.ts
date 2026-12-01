import { describe, expect, it } from "vitest";
import { highlightSegments } from "./highlightSegments";
import { rulePattern } from "./rulePattern";

describe("highlightSegments", () => {
	it("returns the whole text unmarked without a pattern", () => {
		expect(highlightSegments("Use pnpm", undefined)).toEqual([
			{ text: "Use pnpm", match: false },
		]);
	});

	it("marks every match ignoring case", () => {
		expect(highlightSegments("Docs and docs", rulePattern("docs"))).toEqual([
			{ text: "Docs", match: true },
			{ text: " and ", match: false },
			{ text: "docs", match: true },
		]);
	});

	it("marks the span a wildcard covers", () => {
		expect(
			highlightSegments("a token from the theme", rulePattern("token*theme")),
		).toEqual([
			{ text: "a ", match: false },
			{ text: "token from the theme", match: true },
		]);
	});
});
