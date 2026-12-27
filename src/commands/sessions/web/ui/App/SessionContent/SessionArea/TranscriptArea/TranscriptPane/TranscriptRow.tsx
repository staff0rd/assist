import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import type { TranscriptMessage } from "../../../../../types";
import { BrowserResultRow } from "./TranscriptRow/BrowserResultRow";
import { TextRow } from "./TranscriptRow/TextRow";
import { OtherRow } from "./TranscriptRow/OtherRow";

const dimmedSx = { opacity: 0.4, transition: "opacity 160ms" } as const;

export function TranscriptRow({
	message,
	term,
	actions,
	footer,
	dimmed,
}: {
	message: TranscriptMessage;
	term: string;
	actions?: ReactNode;
	footer?: ReactNode;
	dimmed?: boolean;
}) {
	const result = message.role === "user" ? message.result : undefined;
	if (result && message.role === "user" && !message.text)
		return (
			<Box sx={dimmed ? dimmedSx : undefined}>
				<BrowserResultRow result={result} term={term} standalone />
			</Box>
		);
	if (message.role === "user" || message.role === "assistant")
		return (
			<TextRow
				role={message.role}
				text={message.text}
				replies={message.role === "user" ? message.replies : undefined}
				detail={result && <BrowserResultRow result={result} term={term} />}
				term={term}
				actions={actions}
				footer={footer}
				dimmed={dimmed}
			/>
		);
	return dimmed ? (
		<Box sx={dimmedSx}>
			<OtherRow message={message} term={term} />
		</Box>
	) : (
		<OtherRow message={message} term={term} />
	);
}
