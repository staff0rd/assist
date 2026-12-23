import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import type { QuestionReply } from "../../../../../../../../../shared/QuestionReply";
import { sessionTextSize } from "../../../../../../sessionTextSize";
import { HighlightedText } from "./HighlightedText";
import { TextRowBody } from "./TextRowBody";

const listSx = {
	m: 0,
	display: "flex",
	flexDirection: "column",
	gap: 1.5,
} as const;

const questionSx = {
	color: "text.secondary",
	fontSize: (t: Theme) => sessionTextSize(t.tokens.type.secondaryFontSize),
	mb: 0.25,
	overflowWrap: "anywhere",
	textWrap: "pretty",
} as const;

export function QuestionReplies({
	replies,
	term,
}: {
	replies: QuestionReply[];
	term: string;
}) {
	return (
		<Box component="dl" sx={listSx}>
			{replies.map(({ questions, answer }) => (
				<div key={questions.join("\n")}>
					{questions.map((question) => (
						<Box component="dt" key={question} sx={questionSx}>
							<HighlightedText text={question} term={term} />
						</Box>
					))}
					<Box component="dd" sx={{ m: 0 }}>
						<TextRowBody isUser text={answer} term={term} />
					</Box>
				</div>
			))}
		</Box>
	);
}
