import {
	BROWSER_ANSWER_KEY,
	type BrowserAnswer,
} from "../../../../../../shared/browserRequestSchema";
import { closedPreviewDetails } from "../../closedPreviewDetails";
import { miroDecisionDetails } from "../../miroDecisionDetails";
import type { QuestionDecision } from "../QuestionPane/useQuestionPreview";

export function browserRequestHandlers(onDecision: QuestionDecision) {
	const send = (answer: BrowserAnswer) =>
		onDecision(answer === "allow" ? "approve" : "reject", {
			...miroDecisionDetails(),
			answers: { [BROWSER_ANSWER_KEY]: answer },
		});
	return {
		onAllow: () => void send("allow"),
		onDeny: () => void send("deny"),
		onClose: () => void onDecision("reject", closedPreviewDetails()),
	};
}
