import Box from "@mui/material/Box";

const rowSx = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	px: 2,
	py: 1.5,
	bgcolor: "background.default",
	border: 1,
	borderColor: "divider",
	borderRadius: 1,
} as const;

const pinSx = {
	fontFamily: "fontFamilyMono",
	fontSize: 30,
	fontWeight: 600,
	letterSpacing: ".2em",
	color: "text.primary",
} as const;

export function PhonePinValue({ pin }: { pin: string }) {
	return (
		<Box sx={rowSx}>
			<Box component="span" sx={{ fontSize: 14, color: "text.secondary" }}>
				PIN
			</Box>
			<Box component="span" sx={pinSx} data-testid="phone-pin-value">
				{pin}
			</Box>
		</Box>
	);
}
