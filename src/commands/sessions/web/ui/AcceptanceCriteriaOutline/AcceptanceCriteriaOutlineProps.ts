import type { ReactNode } from "react";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import type { CriteriaOutlineDiff } from "./CriteriaOutlineDiff";
import type { CriterionComment } from "./CriterionComment";

export type AcceptanceCriteriaOutlineProps = {
	items: AcceptanceCriterion[];
	onChange: (items: AcceptanceCriterion[]) => void;
	rowExtra?: (item: AcceptanceCriterion, index: number) => ReactNode;
	onComment?: (comment: CriterionComment) => void;
	commentUnavailable?: string | undefined;
	diff?: CriteriaOutlineDiff | undefined;
};
