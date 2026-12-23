import { useState } from "react";
import type { CriteriaOutlineDiff } from "./CriteriaOutlineDiff";
import type { CriteriaEdit } from "./CriteriaEdit";
import type { CriterionCaret, CriterionFocus } from "./CriterionFocus";
import { criterionKeyDown } from "./useCriteriaOutline/criterionKeyDown";
import { criteriaRowEdits } from "./useCriteriaOutline/criteriaRowEdits";
import { parentCriteria } from "./parentCriteria";
import { useAfterPress } from "./useCriteriaOutline/useAfterPress";
import { useCriterionCollapse } from "./useCriteriaOutline/useCriterionCollapse";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";

export function useCriteriaOutline(
	items: AcceptanceCriterion[],
	onChange: (items: AcceptanceCriterion[]) => void,
	diff?: CriteriaOutlineDiff,
) {
	const [focus, setFocus] = useState<CriterionFocus | null>(null);
	const afterPress = useAfterPress();
	const ownCollapse = useCriterionCollapse();
	const {
		collapsed,
		setRowCollapsed,
		onToggle,
		remap,
		collapseAll,
		expandAll,
	} = diff?.collapse ?? ownCollapse;

	const apply = (edit: CriteriaEdit | null, caret: CriterionCaret) => {
		if (!edit) return;
		diff?.onEdit(edit);
		onChange(edit.items);
		remap(edit);
		setFocus({ index: edit.index, caret });
	};

	return {
		focus,
		setFocus,
		afterPress,
		collapsed,
		onKeyDown: criterionKeyDown(items, collapsed, {
			setFocus,
			setRowCollapsed,
			apply,
		}),
		onToggle,
		onCollapseAll: () => collapseAll(parentCriteria(items)),
		onExpandAll: expandAll,
		onDrop: (edit: CriteriaEdit) => apply(edit, "end"),
		onRestore: (old: number) => apply(diff?.restore(old) ?? null, "end"),
		...criteriaRowEdits(items, collapsed, onChange, apply),
	};
}
