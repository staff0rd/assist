import type { useSessionPreviewTabs } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/useSessionPreviewTabs";
import { miroDecisionDetails } from "../App/SessionContent/miroDecisionDetails";
import type { SessionSocket } from "../useSessionSocket";
import { PhonePreviewPills } from "./PhonePreviewPills";

export function PhoneSessionPills({
	sessionId,
	tabs,
	socket,
}: {
	sessionId: string;
	tabs: ReturnType<typeof useSessionPreviewTabs>["tabs"];
	socket: SessionSocket;
}) {
	if (!tabs) return null;
	return (
		<PhonePreviewPills
			{...tabs}
			onClose={(requestId) =>
				socket.sendPrDecision(
					sessionId,
					requestId,
					"reject",
					miroDecisionDetails(),
				)
			}
		/>
	);
}
