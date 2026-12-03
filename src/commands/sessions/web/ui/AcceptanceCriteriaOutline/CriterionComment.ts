import type { SelectionAnchor } from "../App/SelectionCommentPopover";

export type CriterionComment = { quote: string; number: string; note: string };

export type CriterionSelection = SelectionAnchor & {
	number: string;
	field: HTMLTextAreaElement;
};

export type CriterionCommentHandlers = {
	onSelect: (selection: CriterionSelection) => void;
	onDismiss: () => void;
};
