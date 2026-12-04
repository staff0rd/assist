import Box from "@mui/material/Box";

const eyebrowSx = {
	display: "flex",
	justifyContent: "space-between",
	alignItems: "center",
	fontSize: 12,
	fontWeight: 600,
	letterSpacing: ".04em",
	textTransform: "uppercase",
	color: "warning.main",
} as const;

const phaseSx = {
	fontFamily: "fontFamilyMono",
	fontWeight: 400,
	letterSpacing: 0,
	textTransform: "none",
	color: "text.secondary",
} as const;

export function PhonePinEyebrow({
	label,
	phase,
}: {
	label: string;
	phase: number | undefined;
}) {
	return (
		<Box sx={eyebrowSx}>
			<span>{label}</span>
			{phase !== undefined && (
				<Box component="span" sx={phaseSx}>
					phase {phase}
				</Box>
			)}
		</Box>
	);
}
