import { describe, expect, it } from "vitest";
import { formatPreviewComments } from "./formatPreviewComments";

describe("formatPreviewComments", () => {
	it("quotes a comment without a location as before", () => {
		expect(formatPreviewComments([{ quote: "Test AC", note: "why" }])).toEqual([
			"1. On:\n  > Test AC\n   Comment: why\n",
		]);
	});

	it("names where a located comment was left", () => {
		expect(
			formatPreviewComments([
				{
					quote: "Test AC",
					note: "there is no AC on that one",
					on: 'list item "10. Test AC" under heading "#1355 Story"',
				},
			]),
		).toEqual([
			'1. On list item "10. Test AC" under heading "#1355 Story":\n  > Test AC\n   Comment: there is no AC on that one\n',
		]);
	});
});
