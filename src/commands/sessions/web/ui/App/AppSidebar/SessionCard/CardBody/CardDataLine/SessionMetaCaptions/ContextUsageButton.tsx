import ButtonBase from "@mui/material/ButtonBase";
import Popover, { type PopoverActions } from "@mui/material/Popover";
import { useRef, useState } from "react";
import { StopCardActivation } from "../../../../../../StopCardActivation";
import { useRepositionOnContentResize } from "../../../../../SelectionCommentPopover/useRepositionOnContentResize";
import { contextUsageKeys } from "../../../contextUsageKeys";
import { ContextPopoverContent } from "./ContextUsageButton/ContextPopoverContent";
import { contextPercentSx } from "./contextPercentSx";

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

export function ContextUsageButton({
	sessionId,
	usedPct,
}: {
	sessionId: string;
	usedPct: number;
}) {
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const open = Boolean(anchorEl);
	const actions = useRef<PopoverActions | null>(null);
	const content = useRepositionOnContentResize(actions, open);
	const percent = Math.round(usedPct);

	return (
		<StopCardActivation>
			<ButtonBase
				{...contextUsageKeys.triggerProps}
				aria-haspopup="dialog"
				aria-expanded={open}
				aria-label={`Context ${percent}% used, show breakdown`}
				onClick={(e) => setAnchorEl(e.currentTarget)}
				sx={[contextPercentSx(usedPct, "claude-sdk"), buttonSx]}
			>
				{percent}%
			</ButtonBase>
			<Popover
				open={open}
				anchorEl={anchorEl}
				action={actions}
				onClose={() => setAnchorEl(null)}
				anchorOrigin={{ vertical: "top", horizontal: "right" }}
				transformOrigin={{ vertical: "top", horizontal: "left" }}
				slotProps={{
					paper: {
						role: "dialog",
						"aria-label": "Context usage",
						sx: { ml: 1 },
					},
				}}
			>
				<ContextPopoverContent
					ref={content}
					sessionId={sessionId}
					usedPct={percent}
				/>
			</Popover>
		</StopCardActivation>
	);
}
