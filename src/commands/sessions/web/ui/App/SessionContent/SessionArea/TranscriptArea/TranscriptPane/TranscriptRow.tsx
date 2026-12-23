import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import type { TranscriptMessage } from "../../../../../types";
import { SentShellRow } from "../SentShellRow";
import { ClosedPreviewRow } from "./TranscriptRow/ClosedPreviewRow";
import { CompactionRow } from "./TranscriptRow/CompactionRow";
import { TextRow } from "./TranscriptRow/TextRow";
import { ToolRow } from "./TranscriptRow/ToolRow";
import { restartLabel } from "./TranscriptRow/restartLabel";
import { TranscriptDivider } from "./TranscriptRow/TranscriptDivider";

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
	if (message.role === "user" || message.role === "assistant")
		return (
			<TextRow
				role={message.role}
				text={message.text}
				replies={message.role === "user" ? message.replies : undefined}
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

function OtherRow({
	message,
	term,
}: {
	message: Exclude<TranscriptMessage, { role: "user" | "assistant" }>;
	term: string;
}) {
	if (message.role === "compaction")
		return <CompactionRow text={message.text} term={term} />;
	if (message.role === "interrupt")
		return <TranscriptDivider label="Interrupted by you" />;
	if (message.role === "restart")
		return <TranscriptDivider label={restartLabel(message.killed)} />;
	if (message.role === "closed") return <ClosedPreviewRow preview={message} />;
	if (message.role === "shell") return <SentShellRow {...message} />;
	return <ToolRow tool={message.tool} target={message.target} />;
}
