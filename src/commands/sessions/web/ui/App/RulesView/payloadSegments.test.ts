import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadSegments } from "./payloadSegments";

function payload(
	markdown: string,
	starts: number[],
	omitted?: number,
): AdvicePayload {
	return {
		markdown,
		chars: markdown.length,
		omitted,
		sections: starts.map((start, i) => ({
			title: `S${i}`,
			source: "shipped",
			scope: `s${i}`,
			start,
			chars: 1,
		})),
		scopes: [],
	};
}

describe("payloadSegments", () => {
	it("cuts at section starts and where loading stops", () => {
		const markdown = "a".repeat(40);
		const segments = payloadSegments(payload(markdown, [5, 20], 10));
		expect(
			segments.map(({ text, loaded, cut, sectionIndex }) => [
				text.length,
				loaded,
				cut,
				sectionIndex,
			]),
		).toEqual([
			[5, true, false, undefined],
			[15, true, false, 0],
			[10, true, false, 1],
			[10, false, true, undefined],
		]);
		expect(segments.map(({ text }) => text).join("")).toBe(markdown);
	});

	it("marks no cut when everything loads", () => {
		expect(payloadSegments(payload("short", [0]))).toEqual([
			{ text: "short", loaded: true, cut: false, sectionIndex: 0 },
		]);
	});
});
