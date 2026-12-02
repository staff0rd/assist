import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadSectionRows } from "./payloadSectionRows";

describe("payloadSectionRows", () => {
	it("ranks sections by size, keeping each one's anchor and source", () => {
		const payload: AdvicePayload = {
			markdown: "",
			chars: 0,
			limit: 10_000,
			previewChars: 2048,
			sections: [
				{ title: "A", source: "shipped", scope: "a", start: 0, chars: 50 },
				{
					title: "Your rules",
					source: "rules",
					scope: "r",
					start: 60,
					chars: 200,
				},
			],
			scopes: [],
		};
		expect(payloadSectionRows(payload)).toEqual([
			{
				anchor: "payload-section-1",
				title: "Your rules",
				source: "rules",
				chars: 200,
				share: 1,
			},
			{
				anchor: "payload-section-0",
				title: "A",
				source: "shipped",
				chars: 50,
				share: 0.25,
			},
		]);
	});
});
