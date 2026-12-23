import type { Theme } from "@mui/material/styles";
import { changeEdgeSx, type ChangeTone } from "../changeEdgeSx";
import { criterionIndent } from "./criterionIndent";

/** Runs the mark across the outline, however deep the criterion sits. */
export const criterionChangeSx =
	(tone: ChangeTone, depth: number) => (t: Theme) => {
		const edge = changeEdgeSx(t);
		return {
			...edge.row,
			"&::before": {
				...edge.bar,
				...edge[tone],
				right: t.spacing(-1),
				left: `calc(${t.spacing(-1)} - ${criterionIndent(depth)}px)`,
			},
			"&[data-change-current]::before": edge.current,
		};
	};
