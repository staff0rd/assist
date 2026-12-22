import Box from "@mui/material/Box";
import { InstallTerminal } from "../../App/SessionContent/SessionArea/InstallTerminal";
import { LiveTranscriptArea } from "../../App/SessionContent/SessionArea/LiveTranscriptArea";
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
	if (session.seeding && session.seedingInstall)
		return (
			<InstallTerminal
				key={session.id}
				label={session.seeding}
				install={session.seedingInstall}
			/>
		);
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
