import type { PrDecisionDetails } from "../../../../PrDecisionDetails";
import type { SplitPanelSource } from "../../../SplitPanel/SplitPanelSource";
import { useReopeningHighLevelReview } from "../../../useReopeningHighLevelReview";
import { usePreviewPanel } from "./PrPreviewSplit/usePreviewPanel";
import { useSessionPreviewTabs } from "./PreviewTabs/useSessionPreviewTabs";
import { ReopeningPlaceholder } from "./ReopeningPlaceholder";
import type { SessionInfo } from "../../../../types";

export type SendPrDecision = (
	sessionId: string,
	requestId: string,
	decision: "approve" | "reject",
	details: PrDecisionDetails,
) => boolean;

export function useSessionPreviewSource(
	session: SessionInfo | undefined,
	sendPrDecision: SendPrDecision,
	sendInput: (sessionId: string, data: string) => void,
): SplitPanelSource {
	const reopeningPr = useReopeningHighLevelReview(session?.id);
	const tabbed = useSessionPreviewTabs(session);
	return usePreviewPanel({
		placeholder:
			reopeningPr !== undefined && !session?.pendingPrPreview ? (
				<ReopeningPlaceholder prNumber={reopeningPr} />
			) : undefined,
		...tabbed,
		session,
		sessionId: session?.id,
		cwd: session?.cwd,
		sendInput,
		onDecision: (requestId, decision, details) =>
			session
				? sendPrDecision(session.id, requestId, decision, details)
				: false,
	});
}
