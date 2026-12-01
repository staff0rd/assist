import type { KeyboardEvent } from "react";
import type { CriteriaEdit } from "../CriteriaEdit";
import type { CriterionCaret, CriterionFocus } from "../CriterionFocus";
import { criterionKeyAction } from "./criterionKeyAction";
import { readCriterionKey } from "./readCriterionKey";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";

type CriterionKeyHandlers = {
	setFocus: (focus: CriterionFocus) => void;
	setRowCollapsed: (index: number, collapsed: boolean) => void;
	apply: (edit: CriteriaEdit, caret: CriterionCaret) => void;
};

export function criterionKeyDown(
	items: AcceptanceCriterion[],
	collapsed: ReadonlySet<number>,
	handlers: CriterionKeyHandlers,
) {
	return (
		index: number,
		event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		if (event.key === "Enter" || event.key === "Tab") event.preventDefault();
		const action = criterionKeyAction(
			items,
			index,
			collapsed,
			readCriterionKey(event),
		);
		if (!action) return;
		event.preventDefault();
		if (action.kind === "focus")
			handlers.setFocus({ index: action.index, caret: "end" });
		else if (action.kind === "collapse")
			handlers.setRowCollapsed(action.index, action.collapsed);
		else handlers.apply(action.edit, action.caret);
	};
}
