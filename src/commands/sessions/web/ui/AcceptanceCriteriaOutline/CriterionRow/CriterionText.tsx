import { InputBase } from "@mui/material";
import { criterionTextSx } from "../../criterionRowSx";
import type { CriterionRowProps } from "./CriterionRowProps";
import { useCriterionFocus } from "./useCriterionFocus";

export function CriterionText({
	index,
	number,
	text,
	outline,
}: {
	index: number;
	number: string;
	text: string;
	outline: CriterionRowProps["outline"];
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
			inputProps={{ "aria-label": `Criterion ${number}` }}
			onChange={(e) => outline.onText(index, e.target.value)}
			onKeyDown={(event) => outline.onKeyDown(index, event)}
		/>
	);
}
