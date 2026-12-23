import type { ReactNode } from "react";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import type { CriteriaOutlineDiff } from "../CriteriaOutlineDiff";
import type { CriterionCommentHandlers } from "../CriterionComment";
import type { CriterionDrag } from "../CriterionDrag";
import type { CriterionRowProps } from "../CriterionRow/CriterionRowProps";

export type CriteriaOutlineRowsProps = {
	rows: AcceptanceCriterion[];
	outline: CriterionRowProps["outline"];
	drag: CriterionDrag | null;
	onGrip: (index: number) => CriterionRowProps["onGrip"];
	rowExtra?:
		| ((item: AcceptanceCriterion, index: number) => ReactNode)
		| undefined;
	comment: CriterionCommentHandlers | undefined;
	diff: CriteriaOutlineDiff | undefined;
};
