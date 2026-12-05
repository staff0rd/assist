import Box from "@mui/material/Box";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { LiveTranscriptArea } from "../App/SessionContent/SessionArea/LiveTranscriptArea";
import { tooVerboseMessage } from "../App/SessionContent/SessionArea/tooVerboseMessage";
import { SocketShellProviders } from "../App/SessionContent/SessionArea/TranscriptArea/SocketShellProviders";
import { PhoneTerminal } from "./PhoneTerminal";
import { pendingCheck } from "./pendingCheck";
import { pendingPreview } from "./pendingPreview";
import { pendingQuestion } from "./pendingQuestion";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";
import { PhoneSessionPin } from "./PhoneSessionPin";

const terminalSx = {
	flex: 1,
	minHeight: 0,
	display: "flex",
	flexDirection: "column",
} as const;

const sdkBodySx = { flex: 1, minHeight: 0, display: "flex" } as const;

const askTerminalSx = { ...terminalSx, flex: "0 0 22%" } as const;

export function PhoneSessionBody(props: {
	session: SessionInfo;
	socket: SessionSocket;
	io: ReturnType<typeof usePhoneSessionIo>;
	keyboardOpen: boolean;
}) {
	const { session, socket, io } = props;
	const asking = Boolean(
		pendingPreview(session) ??
		pendingQuestion(session) ??
		pendingCheck(session),
	);
	return (
		<SocketShellProviders socket={socket}>
			<Box sx={asking ? askTerminalSx : terminalSx}>
				{session.sdk ? (
					<Box sx={sdkBodySx}>
						<LiveTranscriptArea
							session={session}
							liveTranscripts={socket.liveTranscripts}
							fetchSessionTranscript={socket.fetchSessionTranscript}
							onTooVerbose={(text, isLast) =>
								io.onSend(tooVerboseMessage(text, isLast))
							}
						/>
					</Box>
				) : (
					<PhoneTerminal
						key={session.id}
						sessionId={session.id}
						cols={session.cols}
						rows={session.rows}
						onOutput={socket.onOutput}
						sendSize={io.sendSize}
						reclaimRef={io.reclaimRef}
					/>
				)}
			</Box>
			<PhoneSessionPin {...props} />
		</SocketShellProviders>
	);
}
