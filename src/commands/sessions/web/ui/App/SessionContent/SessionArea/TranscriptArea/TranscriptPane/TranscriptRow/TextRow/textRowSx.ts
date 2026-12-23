import { queuedRowActionsClassName } from "../../../QueuedRowActions";

const actions = `.${queuedRowActionsClassName}`;

const revealActionsSx = {
	[`& ${actions}`]: { opacity: 0, transition: "opacity 120ms" },
	[`&:hover ${actions}, &:focus-within ${actions}`]: { opacity: 1 },
	"@media (hover: none)": { [`& ${actions}`]: { opacity: 1 } },
} as const;

export const textRowSx = (
	isUser: boolean,
	accent: string,
	queued?: boolean,
) => ({
	mb: 1.5,
	pl: 1.5,
	py: 1,
	pr: 1,
	borderLeft: 2,
	borderLeftStyle: queued ? "dashed" : "solid",
	borderColor: accent,
	borderTopRightRadius: 1,
	borderBottomRightRadius: 1,
	bgcolor: isUser ? "action.hover" : "transparent",
	...revealActionsSx,
});
