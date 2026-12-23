import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { criterionRowSx } from "../../criterionRowSx";
import type { CriterionChange } from "../../diffCriteria/CriteriaDiff";
import { criterionChangeSx } from "../criterionChangeSx";
import { criterionIndent } from "../criterionIndent";

export function CriterionRowFrame({
	index,
	depth,
	dragging,
	change,
	children,
}: {
	index: number;
	depth: number;
	dragging: boolean;
	change: CriterionChange | undefined;
	children: ReactNode;
}) {
	return (
		<Box
			sx={[
				criterionRowSx,
				change !== undefined && criterionChangeSx(change.kind, depth),
			]}
			data-criterion-row={index}
			data-criterion-change={change?.order}
			style={{
				marginLeft: criterionIndent(depth),
				opacity: dragging ? 0.4 : 1,
			}}
		>
			{children}
		</Box>
	);
}
