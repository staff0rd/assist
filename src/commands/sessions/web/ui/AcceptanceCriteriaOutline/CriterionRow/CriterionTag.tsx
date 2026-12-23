import { Box } from "@mui/material";
import { criterionTagSx } from "../../criterionTagSx";
import type { CriterionChange } from "../../diffCriteria/CriteriaDiff";

export function CriterionTag({
	change: { kind, from },
}: {
	change: CriterionChange;
}) {
	const label = kind === "added" ? "Added" : from && `Was ${from}`;
	if (!label) return null;
	return (
		<Box component="span" sx={criterionTagSx(kind)}>
			{label}
		</Box>
	);
}
