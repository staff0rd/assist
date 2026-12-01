import { useState } from "react";
import type { CriteriaEdit } from "./CriteriaEdit";
import type { CriterionCaret, CriterionFocus } from "./CriterionFocus";
import { criterionKeyDown } from "./useCriteriaOutline/criterionKeyDown";
import { insertCriterion } from "./useCriteriaOutline/insertCriterion";
import { parentCriteria } from "./parentCriteria";
import { removeCriterion } from "./useCriteriaOutline/removeCriterion";
import { useCriterionCollapse } from "./useCriteriaOutline/useCriterionCollapse";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";

export function useCriteriaOutline(
	items: AcceptanceCriterion[],
	onChange: (items: AcceptanceCriterion[]) => void,
) {
	const [focus, setFocus] = useState<CriterionFocus | null>(null);
	const {
		collapsed,
		setRowCollapsed,
		onToggle,
		remap,
		collapseAll,
		expandAll,
	} = useCriterionCollapse();

	const apply = (edit: CriteriaEdit | null, caret: CriterionCaret) => {
		if (!edit) return;
		onChange(edit.items);
		remap(edit);
		setFocus({ index: edit.index, caret });
	};

	return {
		focus,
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
		onText: (index: number, text: string) =>
			onChange(
				items.map((item, i) => (i === index ? { ...item, text } : item)),
			),
		onAdd: (index: number) =>
			apply(
				insertCriterion(items, index, collapsed, {
					head: items[index].text,
					tail: "",
				}),
				"start",
			),
		onDelete: (index: number) =>
			apply(removeCriterion(items, index, collapsed), "end"),
	};
}
