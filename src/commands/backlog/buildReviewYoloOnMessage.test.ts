import { describe, expect, it } from "vitest";
import { buildReviewCompletionLines } from "./buildReviewCompletionLines";
import { buildReviewConfirmLines } from "./buildReviewConfirmLines";
import { buildReviewYoloOnMessage } from "./buildReviewYoloOnMessage";

describe("buildReviewYoloOnMessage", () => {
	const message = buildReviewYoloOnMessage();

	it("shares the yolo completion rule with the Review prompt", () => {
		const prompt = buildReviewCompletionLines("a12", 3, [], true);
		for (const line of prompt.filter(
			(l) => l.startsWith("- Once every") || l.startsWith("- If a criterion"),
		))
			expect(message).toContain(line);
		expect(message).toContain(buildReviewConfirmLines(true)[0]);
	});

	it("tells the agent to finish checking the criteria and to stop and report if one cannot pass", () => {
		expect(message).toContain("Finish checking every acceptance criterion.");
		expect(message).toContain(
			"If a criterion cannot be made to pass, do not run the completion steps: report what fails",
		);
	});
});
