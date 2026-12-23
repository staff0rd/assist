import BlockIcon from "@mui/icons-material/Block";
import { Box, Tooltip } from "@mui/material";

const iconSx = {
	flex: "none",
	display: "flex",
	alignItems: "center",
	height: "1lh",
	color: "error.main",
	"&:focus-visible": { outline: "2px solid", outlineOffset: "2px" },
} as const;

export function BlockedIcon({ label }: { label: string }) {
	return (
		<Tooltip title={label} enterTouchDelay={0}>
			<Box component="span" role="img" tabIndex={0} sx={iconSx}>
				<BlockIcon sx={{ fontSize: 16 }} />
			</Box>
		</Tooltip>
	);
}
