import Box from "@mui/material/Box";
import type {
	FetchSessionTranscript,
	InterruptSession,
} from "./LiveTranscriptArea";
import { SessionBody } from "./SessionBody";
import { SessionLastMessage } from "./SessionTerminalColumn/SessionLastMessage";
import type { TerminalAreaProps } from "./TerminalArea";
import type { LiveTranscripts, SessionInfo } from "../../../types";
import { useLastMessageHistory } from "../useLastMessageHistory";

const columnSx = {
	position: "relative",
	display: "flex",
	flex: 1,
	minWidth: 0,
	minHeight: 0,
} as const;

export function SessionTerminalColumn({
	activeSession,
	...body
}: TerminalAreaProps & {
	activeSession: SessionInfo | undefined;
	liveTranscripts: LiveTranscripts;
	fetchSessionTranscript: FetchSessionTranscript;
	interruptSession: InterruptSession;
}) {
	const { history, onFetchHistory } = useLastMessageHistory(activeSession?.id);

	return (
		<Box sx={columnSx}>
			<SessionBody {...body} activeSession={activeSession} />
			{activeSession !== undefined && !activeSession.sdk && (
				<SessionLastMessage
					message={activeSession.lastUserMessage}
					history={history}
					onFetchHistory={onFetchHistory}
				/>
			)}
		</Box>
	);
}
