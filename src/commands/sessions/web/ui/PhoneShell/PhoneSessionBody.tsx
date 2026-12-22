import Box from "@mui/material/Box";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { SocketShellProviders } from "../App/SessionContent/SessionArea/TranscriptArea/SocketShellProviders";
import { PhoneSessionView } from "./PhoneSessionBody/PhoneSessionView";
import { phoneTranscriptSx } from "./phoneTranscriptSx";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";
import { PhoneSessionPin } from "./PhoneSessionPin";
import { PhoneAskSheet } from "./PhoneAskSheet";
import { usePhoneAskCollapse } from "./PhoneAskSheet/usePhoneAskCollapse";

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
				<PhoneSessionView session={session} socket={socket} io={io} />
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
