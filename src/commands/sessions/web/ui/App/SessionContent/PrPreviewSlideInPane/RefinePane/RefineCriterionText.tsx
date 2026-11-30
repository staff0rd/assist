import { Typography } from "@mui/material";

export function RefineCriterionText({
	number,
	text,
}: {
	number: string;
	text: string;
}) {
	return (
		<>
			<Typography
				variant="body2"
				sx={{
					fontFamily: "fontFamilyMono",
					color: "text.secondary",
					textAlign: "right",
					pt: 0.25,
				}}
			>
				{`${number}.`}
			</Typography>
			<Typography variant="body2" sx={{ whiteSpace: "pre-wrap", pt: 0.25 }}>
				{text}
			</Typography>
		</>
	);
}
