import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadBudget } from "./payloadBudget";

function payload(chars: number): AdvicePayload {
	return {
		markdown: "",
		chars,
		limit: 10_000,
		previewChars: 2_048,
		sections: [
			{ title: "Intro", source: "shipped", scope: "a", start: 50, chars: 1500 },
			{
				title: "Asking",
				source: "shipped",
				scope: "b",
				start: 1552,
				chars: 6000,
			},
			{
				title: "Your rules",
				source: "rules",
				scope: "advice.rules",
				start: 7554,
				chars: 2100,
			},
		],
		scopes: [],
	};
}

describe("payloadBudget", () => {
	it("splits the chars into shipped and the user's rules", () => {
		expect(payloadBudget(payload(9654))).toMatchObject({
			shipped: 7554,
			rules: 2100,
			over: 0,
		});
	});

	it("reports how far the payload is over the limit", () => {
		expect(payloadBudget(payload(10_271)).over).toBe(271);
	});

	it("names the last section that starts inside the preview", () => {
		expect(payloadBudget(payload(10_271)).lastPreviewed).toBe("Asking");
	});
});
