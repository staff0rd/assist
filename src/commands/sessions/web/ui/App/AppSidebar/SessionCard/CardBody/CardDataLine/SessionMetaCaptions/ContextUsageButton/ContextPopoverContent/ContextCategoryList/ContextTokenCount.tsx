import Typography from "@mui/material/Typography";

export function ContextTokenCount({ tokens }: { tokens: number }) {
	return (
		<Typography
			variant="caption"
			sx={{
				minWidth: 56,
				textAlign: "right",
				fontFamily: "fontFamilyMono",
				color: "text.secondary",
			}}
		>
			{tokens.toLocaleString("en")}
		</Typography>
	);
}
