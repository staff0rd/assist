import { useState } from "react";
import { checkDecisionHandlers } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/checkDecisionHandlers";
import type { QuestionDecision } from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/useQuestionPreview";
import { useReportUnsentText } from "../../App/SessionContent/useReportUnsentText";
import { usePhoneDecision } from "../PhoneQuestionCard/usePhoneDecision";

export function usePhoneCheck(requestId: string, onDecision: QuestionDecision) {
	const [note, setNote] = useState("");
	const { decide, sending, unsent } = usePhoneDecision(onDecision);
	const { onResult, onClose } = checkDecisionHandlers(decide);
	useReportUnsentText(note.trim() ? "your note" : undefined);
	return {
		unsent,
		head: { requestId, disabled: sending, onClose },
		actions: { note, setNote, sending, onResult },
	};
}
