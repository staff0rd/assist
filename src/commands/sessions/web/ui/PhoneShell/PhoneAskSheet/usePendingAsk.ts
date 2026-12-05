import type { SessionInfo } from "../../types";
import { pendingCheck } from "../pendingCheck";
import { pendingPreview } from "../pendingPreview";
import { pendingQuestion } from "../pendingQuestion";
import { useQuestionPage } from "../PhoneQuestionCard/questionPageStore";
import type { AskFooter } from "./AskFooter";
import { checkFooter } from "./checkFooter";
import { previewFooter } from "./previewFooter";
import { questionFooter } from "./questionFooter";

export function usePendingAsk(
	session: SessionInfo,
): { requestId: string; footer: AskFooter } | undefined {
	const preview = pendingPreview(session);
	const question = preview ? undefined : pendingQuestion(session);
	const [page] = useQuestionPage(question?.requestId ?? "");
	if (preview)
		return { requestId: preview.requestId, footer: previewFooter(preview) };
	if (question)
		return {
			requestId: question.requestId,
			footer: questionFooter(question, page),
		};
	const check = pendingCheck(session);
	if (check) return { requestId: check.requestId, footer: checkFooter(check) };
	return undefined;
}
