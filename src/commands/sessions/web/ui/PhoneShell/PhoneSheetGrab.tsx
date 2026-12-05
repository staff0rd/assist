import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";

export const GRAB_HEIGHT = 5;
export const GRAB_WIDTH = 36;

const grabSx = {
	width: GRAB_WIDTH,
	height: GRAB_HEIGHT,
	borderRadius: "3px",
	bgcolor: "text.disabled",
	opacity: 0.5,
	mx: "auto",
	mb: 0.75,
} as const;

export function PhoneSheetGrab({ sx }: { sx?: SxProps<Theme> }) {
	return <Box sx={[grabSx, ...(Array.isArray(sx) ? sx : [sx])]} />;
}
