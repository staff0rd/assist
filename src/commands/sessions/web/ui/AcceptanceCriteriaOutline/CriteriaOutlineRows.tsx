import type { ReactNode } from "react";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import type { CriterionCommentHandlers } from "./CriterionComment";
import type { CriterionDrag } from "./CriterionDrag";
import { CriterionRow } from "./CriterionRow";
import { criterionNumbers } from "./criterionNumbers";
import type { CriterionRowProps } from "./CriterionRow/CriterionRowProps";
import { subtreeEnd } from "./subtreeEnd";
import { visibleCriteria } from "./visibleCriteria";

export function CriteriaOutlineRows({
	rows,
	outline,
	drag,
	onGrip,
	rowExtra,
	comment,
}: {
	rows: AcceptanceCriterion[];
	outline: CriterionRowProps["outline"];
	drag: CriterionDrag | null;
	onGrip: (index: number) => CriterionRowProps["onGrip"];
	rowExtra?:
		| ((item: AcceptanceCriterion, index: number) => ReactNode)
		| undefined;
	comment: CriterionCommentHandlers | undefined;
}) {
	const numbers = criterionNumbers(rows.map((item) => item.depth));
	return visibleCriteria(rows, outline.collapsed).map((index) => (
		<CriterionRow
			key={`criterion-${index}`}
			index={index}
			number={numbers[index]}
			item={rows[index]}
			descendants={subtreeEnd(rows, index) - index - 1}
			outline={outline}
			dragging={drag?.from === index}
			onGrip={onGrip(index)}
			extra={rowExtra?.(rows[index], index)}
			comment={comment}
		/>
	));
}
