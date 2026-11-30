import type { ReactNode } from "react";
import { CheckPane } from "./CheckPane";
import { HighLevelReviewPane } from "./HighLevelReviewPane";
import { MiroBoardPane } from "./MiroBoardPane";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";
import { QuestionPane } from "./QuestionPane";
import { RefinePane } from "./RefinePane";

export function kindPane({
	preview,
	session,
	cwd,
	sendInput,
	onDecision,
}: PrPreviewPaneProps): ReactNode {
	switch (preview.kind) {
		case "miro-board":
			return <MiroBoardPane preview={preview} onDecision={onDecision} />;
		case "question":
			return (
				<QuestionPane
					preview={preview}
					cwd={session?.cwd ?? cwd}
					onDecision={onDecision}
				/>
			);
		case "check":
			return (
				<CheckPane
					preview={preview}
					session={session}
					sendInput={sendInput}
					onDecision={onDecision}
				/>
			);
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
