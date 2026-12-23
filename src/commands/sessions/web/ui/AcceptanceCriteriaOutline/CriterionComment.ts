import type { SelectionAnchor } from "../App/SelectionCommentPopover";

export type CriterionComment = {
	quote: string;
	numbers: string[];
	note: string;
};

export type CriterionSelection = SelectionAnchor & {
	numbers: string[];
	clear: () => void;
};

export type CriterionCommentHandlers = {
	onSelect: (selection: CriterionSelection) => void;
	onDismiss: () => void;
};
