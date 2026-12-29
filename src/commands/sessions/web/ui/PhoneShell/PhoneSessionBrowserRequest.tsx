import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { PhoneBrowserRequestCard } from "./PhoneBrowserRequestCard";

export function PhoneSessionBrowserRequest({
	session,
	request,
	socket,
	keyboardOpen,
}: {
	session: SessionInfo;
	request: PrPreview;
	socket: SessionSocket;
	keyboardOpen: boolean;
}) {
	return (
		<PhoneBrowserRequestCard
			preview={request}
			node={session.node}
			keyboardOpen={keyboardOpen}
			onDecision={(decision, details) =>
				socket.sendPrDecision(session.id, request.requestId, decision, details)
			}
		/>
	);
}
