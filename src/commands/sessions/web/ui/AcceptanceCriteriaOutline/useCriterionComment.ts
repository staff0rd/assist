import { useState } from "react";
import type {
	CriterionComment,
	CriterionCommentHandlers,
	CriterionSelection,
} from "./CriterionComment";

function collapseSelection(field: HTMLTextAreaElement) {
	field.setSelectionRange(field.selectionEnd, field.selectionEnd);
}

export function useCriterionComment(
	onComment: ((comment: CriterionComment) => void) | undefined,
) {
	const [pending, setPending] = useState<CriterionSelection | null>(null);
	const handlers: CriterionCommentHandlers | undefined = onComment && {
		onSelect: setPending,
		onDismiss: () => setPending(null),
	};

	return {
		pending,
		handlers,
		onCancel: () => setPending(null),
		onSend: (note: string) => {
			if (!pending || !onComment) return;
			onComment({ quote: pending.quote, number: pending.number, note });
			collapseSelection(pending.field);
			setPending(null);
		},
	};
}
