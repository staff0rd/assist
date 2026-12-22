import Box from "@mui/material/Box";
import { highlightSegments } from "./highlightSegments";
import { markSx } from "./markSx";

export function Highlighted({
	text,
	pattern,
}: {
	text: string;
	pattern: RegExp | undefined;
}) {
	return highlightSegments(text, pattern).map((segment, index) =>
		segment.match ? (
			<Box key={index} component="mark" sx={markSx}>
				{segment.text}
			</Box>
		) : (
			segment.text
		),
	);
}
