import type { ReactNode } from "react";
import type { PrDecisionDetails } from "../../../PrDecisionDetails";
import { useReopeningHighLevelReview } from "../../useReopeningHighLevelReview";
import { useRulesPanelSource } from "../../useRulesPanelSource";
import { PrPreviewSplit } from "./SessionPreviewSplit/PrPreviewSplit";
import { useSessionPreviewTabs } from "./SessionPreviewSplit/PreviewTabs/useSessionPreviewTabs";
import { ReopeningPlaceholder } from "./SessionPreviewSplit/ReopeningPlaceholder";
import type { SessionInfo } from "../../../types";

export type SendPrDecision = (
	sessionId: string,
	requestId: string,
	decision: "approve" | "reject",
	details: PrDecisionDetails,
) => boolean;

export function SessionPreviewSplit({
	session,
	sendPrDecision,
	sendInput,
	children,
}: {
	session: SessionInfo | undefined;
	sendPrDecision: SendPrDecision;
	sendInput: (sessionId: string, data: string) => void;
	children: ReactNode;
}) {
	const reopeningPr = useReopeningHighLevelReview(session?.id);
	const tabbed = useSessionPreviewTabs(session);
	const rules = useRulesPanelSource(session?.id ?? null);
	return (
		<PrPreviewSplit
			fallback={rules}
			placeholder={
				reopeningPr !== undefined && !session?.pendingPrPreview ? (
					<ReopeningPlaceholder prNumber={reopeningPr} />
				) : undefined
			}
			{...tabbed}
			session={session}
			sessionId={session?.id}
			cwd={session?.cwd}
			sendInput={sendInput}
			onDecision={(requestId, decision, details) =>
				session
					? sendPrDecision(session.id, requestId, decision, details)
					: false
			}
		>
			{children}
		</PrPreviewSplit>
	);
}
