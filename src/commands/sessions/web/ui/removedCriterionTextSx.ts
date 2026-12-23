import type { Theme } from "@mui/material/styles";

export const removedCriterionTextSx = (t: Theme) => ({
	flex: 1,
	minWidth: 0,
	px: 0.75,
	lineHeight: 1.5,
	color: "text.secondary",
	textDecorationColor: t.palette.error.main,
	overflowWrap: "anywhere",
	whiteSpace: "pre-wrap",
});
