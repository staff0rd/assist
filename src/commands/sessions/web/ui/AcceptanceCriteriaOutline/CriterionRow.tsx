import { Box } from "@mui/material";
import { CriterionGrip } from "./CriterionRow/CriterionGrip";
import { CriterionHiddenChip } from "./CriterionRow/CriterionHiddenChip";
import { criterionIndent } from "./criterionIndent";
import type { CriterionRowProps } from "./CriterionRow/CriterionRowProps";
import { CriterionRowActions } from "./CriterionRow/CriterionRowActions";
import { CriterionText } from "./CriterionRow/CriterionText";
import { CriterionToggle } from "./CriterionRow/CriterionToggle";
import { criterionNumberSx, criterionRowSx } from "../criterionRowSx";

export function CriterionRow({
	index,
	number,
	item,
	descendants,
	outline,
	dragging,
	onGrip,
	extra,
	comment,
}: CriterionRowProps) {
	const collapsed = descendants > 0 && outline.collapsed.has(index);
	const onToggle = () => outline.onToggle(index);
	const rowStyle = {
		marginLeft: criterionIndent(item.depth),
		opacity: dragging ? 0.4 : 1,
	};

	return (
		<Box sx={criterionRowSx} data-criterion-row={index} style={rowStyle}>
			<CriterionGrip number={number} onGrip={onGrip} />
			<CriterionToggle
				number={number}
				descendants={descendants}
				collapsed={collapsed}
				onToggle={onToggle}
			/>
			<Box component="span" sx={criterionNumberSx} aria-hidden="true">
				{`${number}.`}
			</Box>
			<CriterionText
				index={index}
				number={number}
				text={item.text}
				outline={outline}
				comment={comment}
			/>
			{collapsed && (
				<CriterionHiddenChip
					number={number}
					hidden={descendants}
					onExpand={onToggle}
				/>
			)}
			{extra}
			<CriterionRowActions
				number={number}
				onAdd={() => outline.onAdd(index)}
				onDelete={() => outline.onDelete(index)}
			/>
		</Box>
	);
}
