import { closedPreviewDetails } from "../../closedPreviewDetails";
import type { QuestionDecision } from "../QuestionPane/useQuestionPreview";
import type { CheckActionsProps } from "./CheckActionsProps";
import { checkAnswerDetails } from "./checkAnswerDetails";

export function checkDecisionHandlers(
	onDecision: QuestionDecision,
): CheckActionsProps & { onClose: () => void } {
	return {
		onResult: (result, note) =>
			onDecision("approve", checkAnswerDetails(result, note)),
		onClose: () => onDecision("reject", closedPreviewDetails()),
	};
}
