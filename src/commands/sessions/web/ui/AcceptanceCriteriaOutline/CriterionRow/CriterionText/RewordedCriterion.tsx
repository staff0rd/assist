import { Box } from "@mui/material";
import { shownCriterionTextSx } from "../../../shownCriterionTextSx";
import { criterionWords } from "../../../diffCriteria/criterionWords";
import { selectedRangeIn } from "../../selectedRangeIn";

export function RewordedCriterion({
	number,
	text,
	was,
	onEdit,
}: {
	number: string;
	text: string;
	was: string;
	onEdit: () => void;
}) {
	return (
		<Box
			role="button"
			tabIndex={0}
			sx={shownCriterionTextSx}
			aria-label={`Edit criterion ${number}: ${text}`}
			data-shown-criterion={number}
			onClick={(event) => {
				if (!selectedRangeIn(event.currentTarget)) onEdit();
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
