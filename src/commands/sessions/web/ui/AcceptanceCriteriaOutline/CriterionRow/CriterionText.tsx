import type { CriterionCommentHandlers } from "../CriterionComment";
import type { CriterionRowProps } from "./CriterionRowProps";
import { CriterionField } from "./CriterionText/CriterionField";
import { RewordedCriterion } from "./CriterionText/RewordedCriterion";
import { useCriterionEditing } from "./CriterionText/useCriterionEditing";

export function CriterionText({
	was,
	...field
}: {
	index: number;
	number: string;
	text: string;
	was: string | undefined;
	outline: CriterionRowProps["outline"];
	comment?: CriterionCommentHandlers | undefined;
}) {
	const { index, number, text, outline, comment } = field;
	const { editing, ...focus } = useCriterionEditing(outline, index);
	if (was !== undefined && !editing)
		return (
			<RewordedCriterion
				number={number}
				text={text}
				was={was}
				onEdit={() => outline.setFocus({ index, caret: "end" })}
				comment={comment}
			/>
		);
	return <CriterionField {...field} {...focus} />;
}
