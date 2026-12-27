import type { ReactNode } from "react";
import { BrowserRequestPane } from "./BrowserRequestPane";
import { CheckPane } from "./CheckPane";
import { MiroBoardPane } from "./MiroBoardPane";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";
import { QuestionPane } from "./QuestionPane";
import { reviewKindPane } from "./reviewKindPane";

export function kindPane(props: PrPreviewPaneProps): ReactNode {
	const { preview, session, cwd, sendInput, onDecision } = props;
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
		case "browser-request":
			return (
				<BrowserRequestPane
					preview={preview}
					session={session}
					onDecision={onDecision}
				/>
			);
		default:
			return reviewKindPane(props);
	}
}
