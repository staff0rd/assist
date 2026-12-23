import type { useSessionPreviewTabs } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/useSessionPreviewTabs";
import { previewTabHandlers } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PrPreviewSplit/PrPreviewSlideIn/TabbedPreviewPane/previewTabHandlers";
import { closedPreviewDetails } from "../App/SessionContent/closedPreviewDetails";
import { usePreviewCloseContext } from "../App/SessionContent/usePreviewCloseContext";
import type { SessionSocket } from "../useSessionSocket";
import { PhonePreviewPills } from "./PhonePreviewPills";

export function PhoneSessionPills({
	sessionId,
	tabbed: { tabs, preview },
	socket,
}: {
	sessionId: string;
	tabbed: Pick<ReturnType<typeof useSessionPreviewTabs>, "tabs" | "preview">;
	socket: Pick<SessionSocket, "sendPrDecision">;
}) {
	const closing = usePreviewCloseContext();
	if (!tabs || !preview) return null;
	const close = (requestId: string) => {
		socket.sendPrDecision(
			sessionId,
			requestId,
			"reject",
			closedPreviewDetails(),
		);
	};
	return (
		<PhonePreviewPills
			{...tabs}
			{...previewTabHandlers(tabs, preview, closing, close)}
		/>
	);
}
