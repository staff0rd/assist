import type { SelectionAnchor } from "../App/SelectionCommentPopover";

export type CriterionComment = { quote: string; number: string; note: string };

export type CriterionSelection = SelectionAnchor & {
	number: string;
	clear: () => void;
};

export type CriterionCommentHandlers = {
	onSelect: (selection: CriterionSelection) => void;
	onDismiss: () => void;
};
