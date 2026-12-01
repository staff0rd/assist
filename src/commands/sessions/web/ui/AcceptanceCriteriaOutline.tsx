import { Box } from "@mui/material";
import { criteriaOutlineSx } from "./AcceptanceCriteriaOutline/criteriaOutlineSx";
import { type ReactNode, useRef } from "react";
import { criterionNumbers } from "./AcceptanceCriteriaOutline/criterionNumbers";
import { CriteriaOutlineHeader } from "./AcceptanceCriteriaOutline/CriteriaOutlineHeader";
import { CriterionDropLine } from "./AcceptanceCriteriaOutline/CriterionDropLine";
import { CriterionRow } from "./AcceptanceCriteriaOutline/CriterionRow";
import type { AcceptanceCriterion } from "./splitAcceptanceCriteria";
import { subtreeEnd } from "./AcceptanceCriteriaOutline/subtreeEnd";
import { useCriteriaOutline } from "./AcceptanceCriteriaOutline/useCriteriaOutline";
import { useCriterionDrag } from "./AcceptanceCriteriaOutline/useCriterionDrag";
import { visibleCriteria } from "./AcceptanceCriteriaOutline/visibleCriteria";

const EMPTY_ROW: AcceptanceCriterion[] = [{ text: "", depth: 0 }];

export function AcceptanceCriteriaOutline({
	items,
	onChange,
	rowExtra,
}: {
	items: AcceptanceCriterion[];
	onChange: (items: AcceptanceCriterion[]) => void;
	rowExtra?: (item: AcceptanceCriterion, index: number) => ReactNode;
}) {
	const listRef = useRef<HTMLDivElement | null>(null);
	const rows = items.length > 0 ? items : EMPTY_ROW;
	const outline = useCriteriaOutline(rows, onChange);
	const { drag, onGrip } = useCriterionDrag(rows, listRef, outline.onDrop);
	const numbers = criterionNumbers(rows.map((item) => item.depth));

	return (
		<Box
			sx={criteriaOutlineSx}
			ref={listRef}
			data-preview-skip
			aria-label="Acceptance criteria"
		>
			<CriteriaOutlineHeader
				items={rows}
				collapsed={outline.collapsed}
				onCollapseAll={outline.onCollapseAll}
				onExpandAll={outline.onExpandAll}
			/>
			{visibleCriteria(rows, outline.collapsed).map((index) => (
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
				/>
			))}
			<CriterionDropLine drag={drag} />
		</Box>
	);
}
