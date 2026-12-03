import { useState } from "react";
import { pasteAndSubmit } from "../../../../../../shared/pasteAndSubmit";
import type { CriterionComment } from "../../../../AcceptanceCriteriaOutline/CriterionComment";
import { commentTarget } from "../../../commentTarget";
import { formatBlockquoteComment } from "../../../formatBlockquoteComment";
import { formatCriterionComment } from "../../../formatCriterionComment";
import type { SessionInfo } from "../../../../types";

export function usePreviewCommentSender(
	session: SessionInfo | undefined,
	sendInput: ((sessionId: string, data: string) => void) | undefined,
	quote: string | undefined,
	onSent: () => void,
) {
	const [sentTo, setSentTo] = useState<string | null>(null);
	const target = commentTarget(sendInput ? session : undefined);
	const live = target.session;

	const send = (text: string) => {
		if (!live || !sendInput) return false;
		pasteAndSubmit(sendInput, live.id, text);
		setSentTo(live.name);
		return true;
	};

	return {
		onSend: (note: string) => {
			if (quote === undefined) return;
			if (send(formatBlockquoteComment(quote, note))) onSent();
		},
		onCriterionComment: (comment: CriterionComment) => {
			send(formatCriterionComment(comment));
		},
		unavailable: target.unavailable,
		sentTo,
		clearSent: () => setSentTo(null),
	};
}
