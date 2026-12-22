import Box from "@mui/material/Box";
import { Highlighted } from "./Highlighted";

export function RuleCode({
	code,
	pattern,
}: {
	code: string;
	pattern: RegExp | undefined;
}) {
	return (
		<Box
			component="span"
			data-preview-skip
			sx={{
				fontFamily: "fontFamilyMono",
				fontSize: "caption.fontSize",
				fontWeight: 400,
				color: "primary.main",
				mr: 1,
			}}
		>
			<Highlighted text={code} pattern={pattern} />
		</Box>
	);
}
