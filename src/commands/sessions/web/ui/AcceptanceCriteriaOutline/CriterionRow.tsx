import { CriterionRowLead } from "./CriterionRow/CriterionRowLead";
import { CriterionHiddenChip } from "./CriterionRow/CriterionHiddenChip";
import { CriterionRowFrame } from "./CriterionRow/CriterionRowFrame";
import type { CriterionRowProps } from "./CriterionRow/CriterionRowProps";
import { CriterionRowActions } from "./CriterionRow/CriterionRowActions";
import { CriterionTag } from "./CriterionRow/CriterionTag";
import { CriterionText } from "./CriterionRow/CriterionText";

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
	change,
}: CriterionRowProps) {
	const collapsed = descendants > 0 && outline.collapsed.has(index);
	const onToggle = () => outline.onToggle(index);

	return (
		<CriterionRowFrame
			index={index}
			depth={item.depth}
			dragging={dragging}
			change={change}
		>
			<CriterionRowLead
				number={number}
				descendants={descendants}
				collapsed={collapsed}
				onToggle={onToggle}
				onGrip={onGrip}
			/>
			<CriterionText
				index={index}
				number={number}
				text={item.text}
				was={change?.was}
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
			{change && <CriterionTag change={change} />}
			{extra}
			<CriterionRowActions
				number={number}
				onAdd={() => outline.onAdd(index)}
				onDelete={() => outline.onDelete(index)}
			/>
		</CriterionRowFrame>
	);
}
