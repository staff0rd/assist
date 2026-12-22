import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadBudget } from "./payloadBudget";

function payload(chars: number, omitted?: number): AdvicePayload {
	return {
		markdown: "",
		chars,
		omitted,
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
			loaded: 9654,
			omitted: 0,
			cutSection: undefined,
		});
	});

	it("counts shared rules apart from the user's own", () => {
		const base = payload(10_000);
		const shared = {
			title: "Testing roles",
			source: "shared" as const,
			scope: "sharedRules",
			start: 9656,
			chars: 344,
		};
		expect(
			payloadBudget({ ...base, sections: [...base.sections, shared] }),
		).toMatchObject({ shipped: 7556, rules: 2100, shared: 344 });
	});

	it("names the section where loading stops", () => {
		expect(payloadBudget(payload(9654, 3000))).toMatchObject({
			loaded: 6654,
			omitted: 3000,
			cutSection: "Asking",
		});
	});

	it("names the next section when loading stops between two", () => {
		expect(payloadBudget(payload(9654, 2100)).cutSection).toBe("Your rules");
	});
});
