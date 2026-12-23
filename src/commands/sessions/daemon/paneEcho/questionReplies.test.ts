import { describe, expect, it } from "vitest";
import type { PrPreview } from "../../shared/SessionInfoBase";
import { questionReplies } from "./questionReplies";

const options = ["Red", "Blue"].map((label) => ({ label, description: "" }));

const preview: PrPreview = {
	requestId: "r1",
	title: "T",
	prNumber: null,
	kind: "question",
	body: JSON.stringify({
		questions: ["Which colour?", 'Which "size"?'].map((question) => ({
			question,
			context: "Why I ask",
			header: "H",
			multiSelect: false,
			options,
		})),
	}),
};

describe("questionReplies", () => {
	it("pairs each question with its answer in form order", () => {
		expect(
			questionReplies(preview, {
				answers: { 'Which "size"?': 'Say "large"', "Which colour?": "Red" },
			}),
		).toEqual([
			{ questions: ["Which colour?"], answer: "Red" },
			{ questions: ['Which "size"?'], answer: 'Say "large"' },
		]);
	});

	it("keeps Other text as part of the answer", () => {
		expect(
			questionReplies(preview, {
				answers: { "Which colour?": "Red, but darker " },
			}),
		).toEqual([{ questions: ["Which colour?"], answer: "Red, but darker" }]);
	});

	it("puts every question above a single decline", () => {
		expect(questionReplies(preview, { decision: "reject" })).toEqual([
			{
				questions: ["Which colour?", 'Which "size"?'],
				answer: "Declined to answer",
			},
		]);
	});
});
