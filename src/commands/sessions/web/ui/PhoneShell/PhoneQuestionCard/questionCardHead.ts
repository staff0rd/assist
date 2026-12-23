import { closedPreviewDetails } from "../../App/SessionContent/closedPreviewDetails";
import type { QuestionDecision } from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/useQuestionPreview";
import type { PhoneCardHeadProps } from "../PhoneCardHead";

export function questionCardHead(
	requestId: string,
	sending: boolean,
	decide: QuestionDecision,
): PhoneCardHeadProps {
	return {
		requestId,
		disabled: sending,
		onClose: () => {
			decide("reject", closedPreviewDetails());
		},
	};
}
