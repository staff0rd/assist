import type { Theme } from "@mui/material/styles";
import { inChanges } from "./inChanges";
import { struckSx } from "./struckSx";

export function wordMarksSx(t: Theme) {
	const { added, removed } = t.tokens.color.diffWord;
	return {
		"& ins[data-change-word]": { textDecoration: "none" },
		[inChanges("ins[data-change-word]")]: {
			bgcolor: added,
			borderRadius: "2px",
		},
		[inChanges("del[data-change-word]")]: {
			...struckSx(t),
			bgcolor: removed,
			borderRadius: "2px",
		},
		[inChanges("ins[data-change-word] code, del[data-change-word] code")]: {
			bgcolor: "transparent",
		},
	};
}
