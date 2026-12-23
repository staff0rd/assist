import type { SessionSocket } from "../useSessionSocket";
import { useSessionPreviewTabs } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/useSessionPreviewTabs";
import { usePreviewCloseState } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PrPreviewSplit/PrPreviewSlideIn/TabbedPreviewPane/usePreviewCloseState";
import { PreviewCloseContext } from "../App/SessionContent/usePreviewCloseContext";
import { sessionTitle } from "../../../shared/sessionTitle";
import { PhoneMoreButton } from "./PhoneActions/PhoneMoreButton";
import { PhoneBackButton } from "./PhoneBackButton";
import { PhoneNavBar } from "./PhoneNavBar";
import { PhoneReconnectingBar } from "./PhoneReconnectingBar";
import { PhoneSessionBody } from "./PhoneSessionBody";
import { PhoneSessionPills } from "./PhoneSessionPills";
import { PhoneStatusStrip } from "./PhoneStatusStrip";
import { useOpenPhoneSession } from "./useOpenPhoneSession";
import { usePhoneSessionIo } from "./usePhoneSessionIo";

export function PhoneSessionScreen({
	socket,
	keyboardOpen,
}: {
	socket: SessionSocket;
	keyboardOpen: boolean;
}) {
	const session = useOpenPhoneSession(socket);
	const io = usePhoneSessionIo(session, socket);
	const tabbed = useSessionPreviewTabs(session);
	const closing = usePreviewCloseState();
	const reconnectingBar = socket.reconnecting && <PhoneReconnectingBar />;
	if (!session) {
		return (
			<>
				<PhoneNavBar left={<PhoneBackButton />} title="Session" />
				{reconnectingBar}
			</>
		);
	}

	return (
		<PreviewCloseContext.Provider value={closing}>
			<PhoneNavBar
				leadingTitle
				left={<PhoneBackButton />}
				title={sessionTitle(session)}
				right={<PhoneMoreButton session={session} />}
			/>
			<PhoneSessionPills
				sessionId={session.id}
				tabbed={tabbed}
				socket={socket}
			/>
			{reconnectingBar}
			<PhoneStatusStrip session={session} localNode={socket.nodes?.local} />
			<PhoneSessionBody
				session={session}
				selected={tabbed.preview ?? undefined}
				socket={socket}
				io={io}
				keyboardOpen={keyboardOpen}
			/>
		</PreviewCloseContext.Provider>
	);
}
