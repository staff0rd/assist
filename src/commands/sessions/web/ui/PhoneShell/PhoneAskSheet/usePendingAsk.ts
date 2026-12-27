import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { pendingBrowserRequest } from "../pendingBrowserRequest";
import { pendingCheck } from "../pendingCheck";
import { pendingPreview } from "../pendingPreview";
import { pendingQuestion } from "../pendingQuestion";
import { useQuestionPage } from "../PhoneQuestionCard/questionPageStore";
import type { AskFooter } from "./AskFooter";
import { browserRequestFooter } from "./browserRequestFooter";
import { checkFooter } from "./checkFooter";
import { previewFooter } from "./previewFooter";
import { questionFooter } from "./questionFooter";

export function usePendingAsk(
	selected: PrPreview | undefined,
): { requestId: string; footer: AskFooter } | undefined {
	const preview = pendingPreview(selected);
	const question = preview ? undefined : pendingQuestion(selected);
	const [page] = useQuestionPage(question?.requestId ?? "");
	if (preview)
		return { requestId: preview.requestId, footer: previewFooter(preview) };
	if (question)
		return {
			requestId: question.requestId,
			footer: questionFooter(question, page),
		};
	const check = pendingCheck(selected);
	if (check) return { requestId: check.requestId, footer: checkFooter(check) };
	const request = pendingBrowserRequest(selected);
	if (request)
		return {
			requestId: request.requestId,
			footer: browserRequestFooter(request),
		};
	return undefined;
}
