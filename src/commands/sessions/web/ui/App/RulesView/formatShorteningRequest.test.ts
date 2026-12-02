import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { formatShorteningRequest } from "./formatShorteningRequest";

function payload(overrides: Partial<AdvicePayload> = {}): AdvicePayload {
	return {
		markdown: "",
		chars: 10_271,
		limit: 10_000,
		previewChars: 2048,
		sections: [
			{
				title: "Asking questions",
				source: "shipped",
				scope: "q",
				start: 0,
				chars: 956,
			},
			{
				title: "Your rules",
				source: "rules",
				scope: "advice.rules",
				start: 0,
				chars: 2102,
			},
			{
				title: "Session IDs",
				source: "shipped",
				scope: "s",
				start: 0,
				chars: 407,
			},
		],
		scopes: [
			{ id: "repo-db", chars: 300 },
			{ id: "user-db", chars: 1612 },
			{ id: "user-node", chars: 0 },
		],
		...overrides,
	};
}

describe("formatShorteningRequest", () => {
	it("states the size against the limit and the overflow", () => {
		expect(formatShorteningRequest(payload())).toContain(
			"are 10,271 / 10,000 chars — over by 271.",
		);
	});

	it("omits the overflow when under the limit", () => {
		expect(formatShorteningRequest(payload({ chars: 9000 }))).not.toContain(
			"over by",
		);
	});

	it("splits shipped and your rules", () => {
		expect(formatShorteningRequest(payload())).toContain(
			"- Shipped by assist: 8,169\n- Your rules: 2,102",
		);
	});

	it("lists sections largest first with their source", () => {
		expect(formatShorteningRequest(payload())).toContain(
			"Largest sections:\n- Your rules (your rules): 2,102\n- Asking questions (shipped by assist): 956\n- Session IDs (shipped by assist): 407",
		);
	});

	it("lists contributing scopes largest first", () => {
		expect(formatShorteningRequest(payload())).toContain(
			"advice.rules chars by scope:\n- user-db: 1,612\n- repo-db: 300\n\n",
		);
	});

	it("asks for proposals through the review pane, not direct edits", () => {
		const request = formatShorteningRequest(payload({ scopes: [] }));
		expect(request).not.toContain("by scope");
		expect(request).toMatch(
			/rule-change review pane\. Don't edit advice\.rules/,
		);
	});
});
