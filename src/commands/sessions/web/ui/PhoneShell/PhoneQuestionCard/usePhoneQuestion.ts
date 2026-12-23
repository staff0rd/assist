import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { miroDecisionDetails } from "../../App/SessionContent/miroDecisionDetails";
import {
	type QuestionDecision,
	useQuestionPreview,
} from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/useQuestionPreview";
import { useReportTypedAnswer } from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/useReportTypedAnswer";
import { questionCardHead } from "./questionCardHead";
import { usePhoneAutoSubmit } from "./usePhoneAutoSubmit";
import { usePhoneDecision } from "./usePhoneDecision";
import { useOwnedQuestionPage } from "./questionPageStore";

export function usePhoneQuestion(
	preview: PrPreview,
	cwd: string | undefined,
	onDecision: QuestionDecision,
) {
	const { questions, state } = useQuestionPreview(preview);
	const [page, setPage] = useOwnedQuestionPage(preview.requestId);
	const { decide, sending, unsent } = usePhoneDecision(onDecision);
	useReportTypedAnswer(state.choices);
	const question = questions[page];
	const last = page === questions.length - 1;

	const answer = (answers: Record<string, string>) =>
		decide("approve", { ...miroDecisionDetails(), answers });

	const auto = usePhoneAutoSubmit({
		cwd,
		questions,
		state,
		onSubmit: answer,
		onAdvance: (index) => {
			if (index === page && !last) setPage(page + 1);
		},
	});

	return {
		questions,
		state,
		pick: auto.pick,
		pickOther: auto.pickOther,
		unsent,
		page,
		setPage,
		question,
		head: questionCardHead(preview.requestId, sending, decide),
		autoSubmit: auto.toggle,
		actions: {
			last,
			canAdvance: Boolean(question && state.answers[question.question]),
			canAnswer: state.answered === questions.length,
			sending,
			onNext: () => setPage(page + 1),
			onAnswer: () => answer(state.answers),
		},
	};
}
