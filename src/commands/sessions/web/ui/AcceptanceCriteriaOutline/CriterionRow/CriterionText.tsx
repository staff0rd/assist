import { InputBase } from "@mui/material";
import type { MouseEvent } from "react";
import { criterionTextSx } from "../../criterionRowSx";
import type { CriterionCommentHandlers } from "../CriterionComment";
import { criterionSelection } from "./criterionSelection";
import type { CriterionRowProps } from "./CriterionRowProps";
import { useCriterionFocus } from "./useCriterionFocus";

export function CriterionText({
	index,
	number,
	text,
	outline,
	comment,
}: {
	index: number;
	number: string;
	text: string;
	outline: CriterionRowProps["outline"];
	comment?: CriterionCommentHandlers | undefined;
}) {
	const fieldRef = useCriterionFocus(
		outline.focus?.index === index ? outline.focus : null,
	);
	return (
		<InputBase
			multiline
			value={text}
			sx={criterionTextSx}
			inputRef={fieldRef}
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
