import { InputBase } from "@mui/material";
import type { FocusEvent, MouseEvent } from "react";
import { criterionTextSx } from "../../../criterionRowSx";
import type { CriterionCommentHandlers } from "../../CriterionComment";
import type { CriterionFocus } from "../../CriterionFocus";
import { criterionSelection } from "../criterionSelection";
import type { CriterionRowProps } from "../CriterionRowProps";
import { useCriterionFocus } from "../useCriterionFocus";

export function CriterionField({
	index,
	number,
	text,
	outline,
	comment,
	focus,
	onFocus,
	onBlur,
}: {
	index: number;
	number: string;
	text: string;
	outline: CriterionRowProps["outline"];
	comment?: CriterionCommentHandlers | undefined;
	focus: CriterionFocus | null;
	onFocus: () => void;
	onBlur: (event: FocusEvent<HTMLElement>) => void;
}) {
	const fieldRef = useCriterionFocus(focus);
	return (
		<InputBase
			multiline
			value={text}
			sx={criterionTextSx}
			inputRef={fieldRef}
			onFocus={onFocus}
			onBlur={onBlur}
			inputProps={{
				"aria-label": `Criterion ${number}`,
				onMouseUp: (event: MouseEvent<HTMLTextAreaElement>) => {
					const selection = criterionSelection(
						event.currentTarget,
						number,
						event.clientX,
					);
					if (selection) comment?.onSelect(selection);
				},
			}}
			onChange={(e) => {
				comment?.onDismiss();
				outline.onText(index, e.target.value);
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") comment?.onDismiss();
				outline.onKeyDown(index, event);
			}}
		/>
	);
}
