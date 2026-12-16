import type { PrPreview } from "../../../shared/SessionInfoBase";
import { parseQuestionPreview } from "../App/SessionContent/PrPreviewSlideInPane/QuestionPane/parseQuestionPreview";

export function pendingQuestion(selected: PrPreview | undefined) {
	if (selected?.kind !== "question") return undefined;
	return parseQuestionPreview(selected.body).length > 0 ? selected : undefined;
}
