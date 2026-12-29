import { describe, expect, it } from "vitest";
import { buildReviewCompletionLines } from "./buildReviewCompletionLines";
import { buildReviewConfirmLines } from "./buildReviewConfirmLines";
import { buildReviewYoloOffMessage } from "./buildReviewYoloOffMessage";

describe("buildReviewYoloOffMessage", () => {
	const message = buildReviewYoloOffMessage();

	it("shares the explicit-completion rule and manual-check wording with the Review prompt", () => {
		const prompt = buildReviewCompletionLines("a12", 3, [], false);
		const start = prompt.indexOf(
			"What counts as a completion confirmation — read carefully:",
		);
		for (const line of prompt.slice(start + 1, start + 4))
			expect(message).toContain(line);
		expect(message).toContain(buildReviewConfirmLines(false).join(" "));
	});

	it("tells the agent not to complete the item until the user says so", () => {
		expect(message).toContain(
			"Do not complete the item until the user explicitly tells you to.",
		);
	});
});
