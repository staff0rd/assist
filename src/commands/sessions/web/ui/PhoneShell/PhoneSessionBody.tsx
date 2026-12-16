import Box from "@mui/material/Box";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { LiveTranscriptArea } from "../App/SessionContent/SessionArea/LiveTranscriptArea";
import { tooVerboseMessage } from "../App/SessionContent/SessionArea/tooVerboseMessage";
import { SocketShellProviders } from "../App/SessionContent/SessionArea/TranscriptArea/SocketShellProviders";
import { PhoneTerminal } from "./PhoneTerminal";
import { phoneTranscriptSx } from "./phoneTranscriptSx";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";
import { PhoneSessionPin } from "./PhoneSessionPin";
import { PhoneAskSheet } from "./PhoneAskSheet";
import { usePhoneAskCollapse } from "./PhoneAskSheet/usePhoneAskCollapse";

const sdkBodySx = { flex: 1, minHeight: 0, display: "flex" } as const;

export function PhoneSessionBody(props: {
	session: SessionInfo;
	selected: PrPreview | undefined;
	socket: SessionSocket;
	io: ReturnType<typeof usePhoneSessionIo>;
	keyboardOpen: boolean;
}) {
	const { session, selected, socket, io } = props;
	const { footer, collapsible, collapsed, expand, pull, transcriptRef } =
		usePhoneAskCollapse(session.id, selected);
	return (
		<SocketShellProviders socket={socket}>
			<Box ref={transcriptRef} sx={phoneTranscriptSx(selected, collapsible)}>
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
			<PhoneAskSheet
				footer={footer}
				collapsed={collapsed}
				onExpand={expand}
				pull={pull}
			>
				<PhoneSessionPin {...props} />
			</PhoneAskSheet>
		</SocketShellProviders>
	);
}
