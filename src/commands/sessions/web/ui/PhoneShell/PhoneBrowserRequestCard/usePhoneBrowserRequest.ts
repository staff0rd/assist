import { useMemo } from "react";
import { parseBrowserRequestBody } from "../../../../shared/parseBrowserRequestBody";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { browserRequestChoices } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/browserRequestChoices";
import { browserRequestHandlers } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/browserRequestHandlers";
import type { QuestionDecision } from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/useQuestionPreview";
import { usePhoneDecision } from "../PhoneQuestionCard/usePhoneDecision";

export function usePhoneBrowserRequest(
	{ requestId, title, body }: PrPreview,
	onDecision: QuestionDecision,
) {
	const request = useMemo(() => parseBrowserRequestBody(body), [body]);
	const { decide, sending, unsent } = usePhoneDecision(onDecision);
	const { onAnswer, onClose } = browserRequestHandlers(decide);
	return {
		request,
		unsent,
		heading: { requestId, title, disabled: sending, onClose },
		actions: {
			choices: browserRequestChoices(request),
			disabled: sending,
			onAnswer,
		},
	};
}
