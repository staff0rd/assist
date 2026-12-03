import type { ReactNode } from "react";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import type { CriterionComment } from "./CriterionComment";

export type AcceptanceCriteriaOutlineProps = {
	items: AcceptanceCriterion[];
	onChange: (items: AcceptanceCriterion[]) => void;
	rowExtra?: (item: AcceptanceCriterion, index: number) => ReactNode;
	onComment?: (comment: CriterionComment) => void;
	commentUnavailable?: string | undefined;
};
