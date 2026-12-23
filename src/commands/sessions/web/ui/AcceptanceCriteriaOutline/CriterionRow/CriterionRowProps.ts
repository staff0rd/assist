import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { CriterionChange } from "../../diffCriteria/CriteriaDiff";
import type { CriterionCommentHandlers } from "../CriterionComment";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import type { useCriteriaOutline } from "../useCriteriaOutline";

export type CriterionRowProps = {
	index: number;
	number: string;
	item: AcceptanceCriterion;
	descendants: number;
	outline: ReturnType<typeof useCriteriaOutline>;
	dragging: boolean;
	onGrip: (event: ReactPointerEvent<HTMLElement>) => void;
	extra?: ReactNode;
	comment?: CriterionCommentHandlers | undefined;
	change?: CriterionChange | undefined;
};
