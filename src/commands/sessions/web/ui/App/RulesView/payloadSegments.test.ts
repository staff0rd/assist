import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadSegments } from "./payloadSegments";

function payload(markdown: string, starts: number[]): AdvicePayload {
	return {
		markdown,
		chars: markdown.length,
		limit: 30,
		previewChars: 10,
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
	it("cuts at section starts, the preview end and the limit", () => {
		const markdown = "a".repeat(40);
		const segments = payloadSegments(payload(markdown, [5, 20]));
		expect(
			segments.map(({ text, zone, marker, sectionIndex }) => [
				text.length,
				zone,
				marker,
				sectionIndex,
			]),
		).toEqual([
			[5, "preview", undefined, undefined],
			[5, "preview", undefined, 0],
			[10, "saved", "preview", undefined],
			[10, "saved", undefined, 1],
			[10, "overflow", "limit", undefined],
		]);
		expect(segments.map(({ text }) => text).join("")).toBe(markdown);
	});

	it("leaves out markers past the end of a short payload", () => {
		const segments = payloadSegments(payload("short", [0]));
		expect(segments).toEqual([
			{ text: "short", zone: "preview", marker: undefined, sectionIndex: 0 },
		]);
	});
});
