import Box from "@mui/material/Box";
import type { TranscriptMessage } from "../../../../../types";
import { foldCompactCommands } from "./foldCompactCommands";
import { groupToolRuns } from "./groupToolRuns";
import { type OnRewind, useRewindConfirm } from "./rewind/useRewindConfirm";
import { ToolRunRow } from "./ToolRunRow";
import { TranscriptRow } from "./TranscriptRow";
import { type OnTooVerbose, useReplyActions } from "./useReplyActions";

const doomedSx = { opacity: 0.4, transition: "opacity 160ms" } as const;

export function TranscriptItems({
	messages,
	term,
	onTooVerbose,
	onRewind,
}: {
	messages: TranscriptMessage[];
	term: string;
	onTooVerbose?: OnTooVerbose;
	onRewind?: OnRewind;
}) {
	const items = groupToolRuns(foldCompactCommands(messages));
	const replyActions = useReplyActions(items, onTooVerbose);
	const rewind = useRewindConfirm(items, onRewind);
	const rows = items.map((item, index) => {
		if (item.kind === "tools") {
			const row = <ToolRunRow key={item.key} calls={item.calls} />;
			return rewind.doomed(index) ? (
				<Box key={item.key} sx={doomedSx}>
					{row}
				</Box>
			) : (
				row
			);
		}
		const { key } = item.message;
		const strip = rewind.strip(key);
		return (
			<TranscriptRow
				key={key}
				message={item.message}
				term={term}
				actions={rewind.action(key) ?? replyActions(item)}
				footer={strip}
				dimmed={rewind.doomed(index)}
			/>
		);
	});
	return (
		<>
			{rows}
			{rewind.toast}
		</>
	);
}
