import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import type { SessionMessage } from "../../../../../../../../../shared/parseSessionMessage";
import { TextRowBody } from "./TextRowBody";
import { TextRowLabel } from "./TextRowLabel";

export function TextRowContent({
	isUser,
	accent,
	sender,
	text,
	term,
	queued,
	actions,
	dimmed,
}: {
	isUser: boolean;
	accent: string;
	sender: SessionMessage | null;
	text: string;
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
				<TextRowBody isUser={isUser} text={sender?.body ?? text} term={term} />
			</Box>
		</Box>
	);
}
