import { contextPercentSx } from "../contextPercentSx";

const buttonSx = {
	px: 0.75,
	mx: -0.75,
	borderRadius: 1,
	"&:hover, &.Mui-focusVisible, &[aria-expanded='true']": {
		bgcolor: "action.selected",
		color: "text.primary",
		opacity: 1,
	},
} as const;

export function contextTriggerSx(usedPct: number) {
	return [
		{ typography: "caption" },
		contextPercentSx(usedPct, "claude-sdk"),
		buttonSx,
	];
}
