import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import type { SessionMessage } from "../../../../../../../../../shared/parseSessionMessage";
import type { QuestionReply } from "../../../../../../../../../shared/QuestionReply";
import { QuestionReplies } from "./QuestionReplies";
import { TextRowBody } from "./TextRowBody";
import { TextRowLabel } from "./TextRowLabel";

export function TextRowContent({
	isUser,
	accent,
	sender,
	text,
	replies,
	detail,
	term,
	queued,
	actions,
	dimmed,
}: {
	isUser: boolean;
	accent: string;
	sender: SessionMessage | null;
	text: string;
	replies?: QuestionReply[];
	detail?: ReactNode;
	term: string;
	queued?: boolean;
	actions?: ReactNode;
	dimmed?: boolean;
}) {
	return (
		<Box sx={{ opacity: dimmed ? 0.4 : 1, transition: "opacity 160ms" }}>
			<TextRowLabel
				isUser={isUser}
				accent={accent}
				sender={sender}
				queued={queued}
				actions={actions}
			/>
			<Box sx={{ opacity: queued ? 0.65 : 1 }}>
				{replies ? (
					<QuestionReplies replies={replies} term={term} />
				) : (
					<TextRowBody
						isUser={isUser}
						text={sender?.body ?? text}
						term={term}
					/>
				)}
			</Box>
			{detail}
		</Box>
	);
}
