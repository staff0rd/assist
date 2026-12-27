import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { touchTarget } from "../../../../../../../designSystem/touchTarget";
import { sessionTypeSize } from "../../../../../../sessionTypeSize";
import { DisclosureChevron } from "../DisclosureChevron";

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
				<DisclosureChevron open={open} />
				Conversation compacted
			</Box>
		</ButtonBase>
	);
}
