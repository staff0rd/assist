import Box from "@mui/material/Box";

export const GRAB_HEIGHT = 5;

const grabSx = {
	width: 36,
	height: GRAB_HEIGHT,
	borderRadius: "3px",
	bgcolor: "text.disabled",
	opacity: 0.5,
	mx: "auto",
	mb: 0.75,
} as const;

export function PhoneSheetGrab() {
	return <Box sx={grabSx} />;
}
