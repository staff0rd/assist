import Box from "@mui/material/Box";
import { StartupTerminal } from "../../App/SessionContent/SessionArea/StartupTerminal";
import { LiveTranscriptArea } from "../../App/SessionContent/SessionArea/LiveTranscriptArea";
import { startupTerminalView } from "../../App/SessionContent/SessionArea/startupTerminalView";
import { tooVerboseMessage } from "../../App/SessionContent/SessionArea/tooVerboseMessage";
import type { SessionInfo } from "../../types";
import type { SessionSocket } from "../../useSessionSocket";
import { PhoneTerminal } from "../PhoneTerminal";
import type { usePhoneSessionIo } from "../usePhoneSessionIo";

const sdkBodySx = { flex: 1, minHeight: 0, display: "flex" } as const;

export function PhoneSessionView({
	session,
	socket,
	io,
}: {
	session: SessionInfo;
	socket: SessionSocket;
	io: ReturnType<typeof usePhoneSessionIo>;
}) {
	const startup = startupTerminalView(session);
	if (startup) return <StartupTerminal key={session.id} {...startup} />;
	if (session.sdk)
		return (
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
		);
	return (
		<PhoneTerminal
			key={session.id}
			sessionId={session.id}
			cols={session.cols}
			rows={session.rows}
			onOutput={socket.onOutput}
			sendSize={io.sendSize}
			reclaimRef={io.reclaimRef}
		/>
	);
}
