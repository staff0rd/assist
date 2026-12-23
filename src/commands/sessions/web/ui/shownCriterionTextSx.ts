import { criterionTextSx } from "./criterionRowSx";

export const shownCriterionTextSx = {
	...criterionTextSx,
	minWidth: 0,
	overflowWrap: "anywhere",
	whiteSpace: "pre-wrap",
	cursor: "text",
} as const;
