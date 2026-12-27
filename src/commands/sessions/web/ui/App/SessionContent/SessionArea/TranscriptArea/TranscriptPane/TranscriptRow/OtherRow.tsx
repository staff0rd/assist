import type { TranscriptMessage } from "../../../../../../types";
import { SentShellRow } from "../../SentShellRow";
import { ClosedPreviewRow } from "./ClosedPreviewRow";
import { CompactionRow } from "./CompactionRow";
import { ToolRow } from "./ToolRow";
import { restartLabel } from "./restartLabel";
import { TranscriptDivider } from "./TranscriptDivider";

export function OtherRow({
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
