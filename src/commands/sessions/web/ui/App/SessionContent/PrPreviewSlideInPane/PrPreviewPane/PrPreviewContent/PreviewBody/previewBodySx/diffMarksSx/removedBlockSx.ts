import type { Theme } from "@mui/material/styles";
import { removedMarkSelector } from "../../../../../../../../removedMarkSelector";
import { inChanges } from "./inChanges";
import { struckSx } from "./struckSx";

export function removedBlockSx(t: Theme) {
	return {
		[`&& [data-diff-view="result"] :is(${removedMarkSelector})`]: {
			display: "none",
		},
		[inChanges('[data-change="removed"]')]: {
			...struckSx(t),
			color: "text.secondary",
		},
		[inChanges('li[data-change="removed"]')]: {
			listStyleType: "none",
			counterIncrement: "list-item 0",
		},
		[inChanges('[data-change="removed"] img, [data-change="removed"] svg')]: {
			opacity: 0.5,
		},
		[inChanges('[data-diagram][data-change="removed"]::after')]: {
			content: '"Removed diagram"',
		},
	};
}
