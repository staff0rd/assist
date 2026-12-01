import Box from "@mui/material/Box";
import { highlightSegments } from "./highlightSegments";

export function Highlighted({
	text,
	pattern,
}: {
	text: string;
	pattern: RegExp | undefined;
}) {
	return highlightSegments(text, pattern).map((segment, index) =>
		segment.match ? (
			<Box
				key={index}
				component="mark"
				sx={(t) => ({
					bgcolor: t.tokens.color.mark.background,
					color: t.tokens.color.mark.text,
					borderRadius: `${t.tokens.radius.sm / 2}px`,
					px: 0.125,
				})}
			>
				{segment.text}
			</Box>
		) : (
			segment.text
		),
	);
}
