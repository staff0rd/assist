import type { PreviewDecision } from "../shared/PreviewDecision";
import { parseQuestions } from "../shared/parseQuestions";
import type { PrPreview } from "../shared/SessionInfoBase";
import type { DecideOptions } from "./DecideOptions";
import { noteOf } from "./noteOf";
import { parseAnswers } from "./parseAnswers";

export function questionDecision(
	preview: PrPreview,
	options: DecideOptions,
): PreviewDecision {
	if (options.reject)
		return { decision: "reject", reason: noteOf(options.reject) };
	const questions = parseQuestions(preview.body);
	if (!questions) throw new Error("The pending question form is unreadable");
	if (!options.answer?.length)
		throw new Error("Answer a question form with --answer <choice>");
	return {
		decision: "approve",
		answers: parseAnswers(questions, options.answer),
	};
}
