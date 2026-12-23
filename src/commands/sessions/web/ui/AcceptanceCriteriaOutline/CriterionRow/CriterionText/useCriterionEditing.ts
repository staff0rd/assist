import { type FocusEvent, useState } from "react";
import type { CriterionRowProps } from "../CriterionRowProps";

/** Whether a criterion is being edited, so its marks stay out of the way. */
export function useCriterionEditing(
	{ focus: focused, setFocus, afterPress }: CriterionRowProps["outline"],
	index: number,
) {
	const focus = focused?.index === index ? focused : null;
	const [editing, setEditing] = useState(focus !== null);
	const [seen, setSeen] = useState(focus);
	if (focus !== seen) {
		setSeen(focus);
		if (focus) setEditing(true);
	}

	return {
		editing,
		focus,
		onFocus: () => setEditing(true),
		onBlur: ({ currentTarget }: FocusEvent<HTMLElement>) => {
			// why: a field keeps the document's focus when only the window loses it
			const hasFocus = () => document.activeElement === currentTarget;
			if (hasFocus()) return;
			afterPress(() => {
				if (hasFocus()) return;
				setEditing(false);
				setFocus((current) => (current === focus ? null : current));
			});
		},
	};
}
