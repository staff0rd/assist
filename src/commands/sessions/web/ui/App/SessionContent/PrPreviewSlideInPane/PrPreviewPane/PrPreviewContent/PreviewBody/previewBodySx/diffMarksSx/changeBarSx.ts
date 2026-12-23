import type { Theme } from "@mui/material/styles";
import { changeEdgeSx } from "../../../../../../../../changeEdgeSx";
import { inChanges } from "./inChanges";

export function changeBarSx(t: Theme) {
	const edge = changeEdgeSx(t);
	const indent = t.spacing(2.5);
	return {
		[inChanges("[data-change]")]: edge.row,
		[inChanges("[data-change]::before")]: {
			...edge.bar,
			right: `calc(-1 * ${indent})`,
			left: `min(${t.spacing(-1)}, calc(-1 * var(--change-indent, 1) * ${indent}))`,
		},
		[inChanges('[data-change="added"]::before')]: edge.added,
		[inChanges('[data-change="removed"]::before')]: edge.removed,
		[inChanges("[data-change][data-change-current]::before")]: edge.current,
	};
}
