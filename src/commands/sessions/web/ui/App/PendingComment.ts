import type { SelectionAnchor } from "./SelectionCommentPopover";

export type PendingComment = SelectionAnchor & {
	start: number;
	end: number;
	on?: string;
	/** Only text a diff shows as removed is selected. */
	removed?: boolean;
};
