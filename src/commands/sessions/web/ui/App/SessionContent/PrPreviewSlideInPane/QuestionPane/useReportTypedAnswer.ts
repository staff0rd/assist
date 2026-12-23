import { useReportUnsentText } from "../../useReportUnsentText";
import type { useQuestionAnswers } from "./useQuestionAnswers";

export function useReportTypedAnswer(
	choices: ReturnType<typeof useQuestionAnswers>["choices"],
): void {
	const typed = choices.some((c) => c.otherOn && c.otherText.trim());
	useReportUnsentText(typed ? "your typed answer" : undefined);
}
