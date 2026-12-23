import { Box } from "@mui/material";
import { criterionNumberSx } from "../../criterionRowSx";
import { CriterionGrip } from "./CriterionGrip";
import type { CriterionRowProps } from "./CriterionRowProps";
import { CriterionToggle } from "./CriterionToggle";

export function CriterionRowLead({
	number,
	descendants,
	collapsed,
	onToggle,
	onGrip,
}: Pick<CriterionRowProps, "number" | "descendants" | "onGrip"> & {
	collapsed: boolean;
	onToggle: () => void;
}) {
	return (
		<>
			<CriterionGrip number={number} onGrip={onGrip} />
			<CriterionToggle
				number={number}
				descendants={descendants}
				collapsed={collapsed}
				onToggle={onToggle}
			/>
			<Box component="span" sx={criterionNumberSx} aria-hidden="true">
				{`${number}.`}
			</Box>
		</>
	);
}
