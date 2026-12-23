import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import type { CriteriaEdit } from "../CriteriaEdit";
import type { CriterionCaret } from "../CriterionFocus";
import { insertCriterion } from "./insertCriterion";
import { removeCriterion } from "./removeCriterion";

export function criteriaRowEdits(
	items: AcceptanceCriterion[],
	collapsed: ReadonlySet<number>,
	onChange: (items: AcceptanceCriterion[]) => void,
	apply: (edit: CriteriaEdit, caret: CriterionCaret) => void,
) {
	return {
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
