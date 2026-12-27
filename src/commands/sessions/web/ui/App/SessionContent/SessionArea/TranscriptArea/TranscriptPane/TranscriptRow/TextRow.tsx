import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import { parseSessionMessage } from "../../../../../../../../shared/parseSessionMessage";
import type { QuestionReply } from "../../../../../../../../shared/QuestionReply";
import { TextRowContent } from "./TextRow/TextRowContent";
import { textRowSx } from "./TextRow/textRowSx";

export function TextRow({
	role,
	text,
	replies,
	detail,
	term,
	queued,
	actions,
	footer,
	dimmed,
}: {
	role: "user" | "assistant";
	text: string;
	replies?: QuestionReply[];
	detail?: ReactNode;
	term: string;
	queued?: boolean;
	actions?: ReactNode;
	footer?: ReactNode;
	dimmed?: boolean;
}) {
	const isUser = role === "user";
	const sender = isUser ? parseSessionMessage(text) : null;
	const accent = sender
		? "secondary.main"
		: isUser
			? "info.main"
			: "success.main";
	return (
		<Box sx={textRowSx(isUser, accent, queued)}>
			<TextRowContent
				isUser={isUser}
				accent={accent}
				sender={sender}
				text={text}
				replies={replies}
				detail={detail}
				term={term}
				queued={queued}
				actions={actions}
				dimmed={dimmed}
			/>
			{footer}
		</Box>
	);
}
