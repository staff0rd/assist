import Typography from "@mui/material/Typography";
import { Highlighted } from "./Highlighted";

export function RuleCode({
	code,
	pattern,
}: {
	code: string | undefined;
	pattern: RegExp | undefined;
}) {
	return (
		<Typography
			variant="caption"
			sx={{
				fontFamily: "fontFamilyMono",
				color: code ? "primary.main" : "text.disabled",
				pt: 0.25,
			}}
		>
			{code ? <Highlighted text={code} pattern={pattern} /> : "—"}
		</Typography>
	);
}
