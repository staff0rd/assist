import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { touchTarget } from "../../../../../../../designSystem/touchTarget";
import { sessionTypeSize } from "../../../../../../sessionTypeSize";

const line = { content: '""', flex: 1, height: "1px", bgcolor: "divider" };

const dividerSx = {
	display: "flex",
	alignItems: "center",
	gap: 1.25,
	width: "100%",
	minHeight: touchTarget,
	mb: 1,
	typography: "caption",
	fontSize: sessionTypeSize("caption"),
	color: "text.secondary",
	"&::before": line,
	"&::after": line,
	"&:hover": { color: "text.primary" },
	"&.Mui-focusVisible": {
		outline: 2,
		outlineColor: "primary.main",
		outlineOffset: 2,
	},
} as const;

export function CompactionDivider({
	open,
	onToggle,
}: {
	open: boolean;
	onToggle: () => void;
}) {
	return (
		<ButtonBase
			data-preview-skip
			aria-expanded={open}
			onClick={onToggle}
			sx={dividerSx}
		>
			<Box
				component="span"
				sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
			>
				<ChevronRightIcon
					sx={{
						fontSize: 16,
						transform: open ? "rotate(90deg)" : "none",
						transition: "transform .2s ease",
						"@media (prefers-reduced-motion: reduce)": { transition: "none" },
					}}
				/>
				Conversation compacted
			</Box>
		</ButtonBase>
	);
}
