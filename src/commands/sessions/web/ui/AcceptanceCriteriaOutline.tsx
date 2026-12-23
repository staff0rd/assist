import { Box } from "@mui/material";
import { useRef } from "react";
import type { AcceptanceCriteriaOutlineProps } from "./AcceptanceCriteriaOutline/AcceptanceCriteriaOutlineProps";
import { CriteriaOutlineHeader } from "./AcceptanceCriteriaOutline/CriteriaOutlineHeader";
import { CriteriaOutlineRows } from "./AcceptanceCriteriaOutline/CriteriaOutlineRows";
import { criteriaOutlineSx } from "./AcceptanceCriteriaOutline/criteriaOutlineSx";
import { CriterionCommentPopover } from "./AcceptanceCriteriaOutline/CriterionCommentPopover";
import { CriterionDropLine } from "./AcceptanceCriteriaOutline/CriterionDropLine";
import { useCriteriaOutline } from "./AcceptanceCriteriaOutline/useCriteriaOutline";
import { useCriterionComment } from "./AcceptanceCriteriaOutline/useCriterionComment";
import { useCriterionDrag } from "./AcceptanceCriteriaOutline/useCriterionDrag";
import type { AcceptanceCriterion } from "./splitAcceptanceCriteria";

const EMPTY_ROW: AcceptanceCriterion[] = [{ text: "", depth: 0 }];

export function AcceptanceCriteriaOutline({
	items,
	onChange,
	rowExtra,
	onComment,
	commentUnavailable,
	diff,
}: AcceptanceCriteriaOutlineProps) {
	const listRef = useRef<HTMLDivElement | null>(null);
	const rows = items.length > 0 ? items : EMPTY_ROW;
	const outline = useCriteriaOutline(rows, onChange, diff);
	const { drag, onGrip } = useCriterionDrag(rows, listRef, outline.onDrop);
	const comment = useCriterionComment(onComment);

	return (
		<Box
			sx={criteriaOutlineSx}
			ref={listRef}
			data-preview-skip
			aria-label="Acceptance criteria"
			onClick={comment.onClick}
		>
			<CriteriaOutlineHeader
				items={rows}
				collapsed={outline.collapsed}
				onCollapseAll={outline.onCollapseAll}
				onExpandAll={outline.onExpandAll}
			/>
			<CriteriaOutlineRows
				rows={rows}
				outline={outline}
				drag={drag}
				onGrip={onGrip}
				rowExtra={rowExtra}
				comment={comment.handlers}
				diff={diff?.shown ? diff : undefined}
			/>
			<CriterionDropLine drag={drag} />
			{onComment && (
				<CriterionCommentPopover
					comment={comment}
					unavailable={commentUnavailable}
				/>
			)}
		</Box>
	);
}
