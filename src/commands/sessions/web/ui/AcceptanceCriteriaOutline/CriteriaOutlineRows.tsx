import type { CriteriaOutlineRowsProps } from "./CriteriaOutlineRows/CriteriaOutlineRowsProps";
import { CriterionRow } from "./CriterionRow";
import { criterionNumbers } from "./criterionNumbers";
import { subtreeEnd } from "./subtreeEnd";
import { outlineEntries } from "./CriteriaOutlineRows/outlineEntries";
import { RemovedCriterionRow } from "./CriteriaOutlineRows/RemovedCriterionRow";

export function CriteriaOutlineRows({
	rows,
	outline,
	drag,
	onGrip,
	rowExtra,
	comment,
	diff,
}: CriteriaOutlineRowsProps) {
	const numbers = criterionNumbers(rows.map((item) => item.depth));
	return outlineEntries(rows, outline.collapsed, diff?.removed ?? []).map(
		(entry) => {
			if (entry.removed)
				return (
					<RemovedCriterionRow
						key={`removed-${entry.removed.old}`}
						removed={entry.removed}
						onRestore={outline.onRestore}
						comment={comment}
					/>
				);
			const { index } = entry;
			return (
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
					change={diff?.changes.get(index)}
				/>
			);
		},
	);
}
