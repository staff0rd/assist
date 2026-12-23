import { Box } from "@mui/material";
import { shownCriterionTextSx } from "../../../shownCriterionTextSx";
import { criterionWords } from "../../../diffCriteria/criterionWords";
import type { CriterionCommentHandlers } from "../../CriterionComment";
import { shownCriterionSelection } from "../../shownCriterionSelection";

export function RewordedCriterion({
	number,
	text,
	was,
	onEdit,
	comment,
}: {
	number: string;
	text: string;
	was: string;
	onEdit: () => void;
	comment: CriterionCommentHandlers | undefined;
}) {
	return (
		<Box
			role="button"
			tabIndex={0}
			sx={shownCriterionTextSx}
			aria-label={`Edit criterion ${number}: ${text}`}
			onClick={(event) => {
				const selection = shownCriterionSelection(
					event.currentTarget,
					number,
					event.clientX,
				);
				if (selection) comment?.onSelect(selection);
				else onEdit();
			}}
			onKeyDown={(event) => {
				if (event.key !== "Enter" && event.key !== " ") return;
				event.preventDefault();
				onEdit();
			}}
		>
			{criterionWords(was, text).map(({ kind, text: words }, i) => {
				const key = `${i}-${kind}`;
				if (kind === "same") return <span key={key}>{words}</span>;
				const Mark = kind;
				return (
					<Mark key={key} data-change-word="">
						{words}
					</Mark>
				);
			})}
		</Box>
	);
}
