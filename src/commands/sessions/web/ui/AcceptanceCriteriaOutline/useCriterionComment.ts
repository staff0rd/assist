import { type MouseEvent, useState } from "react";
import type {
	CriterionComment,
	CriterionCommentHandlers,
	CriterionSelection,
} from "./CriterionComment";
import { shownCriteriaSelection } from "./shownCriteriaSelection";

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
		onClick: (event: MouseEvent<HTMLElement>) => {
			const selection = shownCriteriaSelection(
				event.currentTarget,
				event.target as Element,
				event.clientX,
			);
			if (selection) handlers?.onSelect(selection);
		},
		onCancel: () => setPending(null),
		onSend: (note: string) => {
			if (!pending || !onComment) return;
			onComment({ quote: pending.quote, numbers: pending.numbers, note });
			pending.clear();
			setPending(null);
		},
	};
}
