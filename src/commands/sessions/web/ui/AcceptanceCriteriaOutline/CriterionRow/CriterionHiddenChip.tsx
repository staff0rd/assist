import { ButtonBase } from "@mui/material";
import { criterionHiddenChipSx } from "../../criterionRowSx";

export function CriterionHiddenChip({
	number,
	hidden,
	onExpand,
}: {
	number: string;
	hidden: number;
	onExpand: () => void;
}) {
	return (
		<ButtonBase
			sx={criterionHiddenChipSx}
			aria-label={`Show ${hidden} hidden criteria under ${number}`}
			onClick={onExpand}
		>
			{`+${hidden}`}
		</ButtonBase>
	);
}
