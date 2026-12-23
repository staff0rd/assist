import { useState } from "react";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { closedPreviewDetails } from "../../closedPreviewDetails";
import { miroDecisionDetails } from "../../miroDecisionDetails";
import { useReportUnsentText } from "../../useReportUnsentText";
import { autoSubmitAnswers } from "./autoSubmitAnswers";
import { useAskQuestionAutoSubmit } from "./useAskQuestionAutoSubmit";
import {
	type QuestionDecision,
	useQuestionPreview,
} from "./useQuestionPreview";

export function useQuestionPaneActions(
	preview: PrPreview,
	cwd: string | undefined,
	onDecision: QuestionDecision,
) {
	const { questions, state } = useQuestionPreview(preview);
	const auto = useAskQuestionAutoSubmit(cwd);
	const typed = state.choices.some((c) => c.otherOn && c.otherText.trim());
	useReportUnsentText(typed ? "your typed answer" : undefined);
	const [unsent, setUnsent] = useState(false);
	const decide: QuestionDecision = (decision, details) => {
		const sent = onDecision(decision, details) !== false;
		setUnsent(!sent);
		return sent;
	};
	const submit = (answers: Record<string, string>) =>
		decide("approve", { ...miroDecisionDetails(), answers });
	const pick = (index: number, label: string) => {
		state.pick(index, label);
		const answers = autoSubmitAnswers(questions, state.choices, index, label);
		if (!answers) return auto.cancel();
		auto.whenLoaded((enabled) => {
			if (enabled) submit(answers);
		});
	};
	const pickOther = (index: number) => {
		auto.cancel();
		state.pickOther(index);
	};

	return {
		questions,
		state: { ...state, pick, pickOther },
		auto,
		unsent,
		submitIfAnswered: () => {
			if (state.answered === questions.length) submit(state.answers);
		},
		answer: () => submit(state.answers),
		close: () => decide("reject", closedPreviewDetails()),
	};
}
