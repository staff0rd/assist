import Box from "@mui/material/Box";
import { TextRowBody } from "../TextRow/TextRowBody";
import { summaryMarkdown } from "./summaryMarkdown";

const summarySx = {
	mb: 2,
	pl: 1.5,
	pr: 1,
	py: 0.5,
	borderLeft: 2,
	borderColor: "divider",
	"&& > *": { color: "text.secondary" },
	"&& :is(h1, h2, h3, h4, h5, h6)": {
		color: "text.primary",
		fontSize: "inherit",
		lineHeight: "inherit",
		mt: 1.5,
		mb: 0.5,
	},
} as const;

export function CompactionSummary({
	text,
	term,
}: {
	text: string;
	term: string;
}) {
	return (
		<Box sx={summarySx}>
			<TextRowBody
				isUser={false}
				text={term ? text : summaryMarkdown(text)}
				term={term}
			/>
		</Box>
	);
}
