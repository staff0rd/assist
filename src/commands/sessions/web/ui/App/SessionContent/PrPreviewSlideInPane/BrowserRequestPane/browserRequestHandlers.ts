import {
	BROWSER_ANSWER_KEY,
	type BrowserAnswer,
} from "../../../../../../shared/browserRequestSchema";
import { closedPreviewDetails } from "../../closedPreviewDetails";
import { miroDecisionDetails } from "../../miroDecisionDetails";
import type { QuestionDecision } from "../QuestionPane/useQuestionPreview";

export function browserRequestHandlers(onDecision: QuestionDecision) {
	return {
		onAnswer: (answer: BrowserAnswer) =>
			void onDecision(answer === "deny" ? "reject" : "approve", {
				...miroDecisionDetails(),
				answers: { [BROWSER_ANSWER_KEY]: answer },
			}),
		onClose: () => void onDecision("reject", closedPreviewDetails()),
	};
}
