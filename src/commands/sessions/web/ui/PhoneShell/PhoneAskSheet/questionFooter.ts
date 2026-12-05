import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { parseQuestionPreview } from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/parseQuestionPreview";
import { previewKindColor } from "../PhonePreviewCard/previewKindColor";
import type { AskFooter } from "./AskFooter";

export function questionFooter(preview: PrPreview, page: number): AskFooter {
	const questions = parseQuestionPreview(preview.body);
	const index = Math.min(page, questions.length - 1);
	return {
		caption: `Question · ${index + 1} of ${questions.length}`,
		color: previewKindColor(preview),
		title: questions[index]?.question ?? preview.title,
	};
}
