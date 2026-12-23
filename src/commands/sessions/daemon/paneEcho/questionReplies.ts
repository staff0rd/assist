import { parseQuestions } from "../../shared/parseQuestions";
import type { PrPreview } from "../../shared/SessionInfoBase";
import type { QuestionReply } from "../../shared/QuestionReply";
import { answersOf } from "./answersOf";

export function questionReplies(
	preview: PrPreview,
	d: Record<string, unknown>,
): QuestionReply[] {
	const order = (parseQuestions(preview.body) ?? []).map((q) => q.question);
	if (d.decision === "reject")
		return [{ questions: order, answer: "Declined to answer" }];
	const answers = answersOf(d);
	const keys = [
		...order.filter((question) => question in answers),
		...Object.keys(answers).filter((question) => !order.includes(question)),
	];
	return keys
		.map((question) => ({
			questions: [question],
			answer: answers[question].trim(),
		}))
		.filter((reply) => reply.answer);
}
