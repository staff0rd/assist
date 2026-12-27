import type { ReactNode } from "react";
import { HighLevelReviewPane } from "./HighLevelReviewPane";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";
import { RefinePane } from "./RefinePane";

export function reviewKindPane({
	preview,
	session,
	sendInput,
	onDecision,
}: PrPreviewPaneProps): ReactNode {
	switch (preview.kind) {
		case "high-level-review":
			return (
				<HighLevelReviewPane
					preview={preview}
					session={session}
					sendInput={sendInput}
					onDecision={onDecision}
				/>
			);
		case "github-issue-refine":
			return (
				<RefinePane
					key={preview.requestId}
					preview={preview}
					session={session}
					sendInput={sendInput}
					onDecision={onDecision}
				/>
			);
		default:
			return null;
	}
}
