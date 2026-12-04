import type { PrPreviewFooterProps } from "../PrPreviewFooterProps";
import { PrPreviewActions } from "./PrPreviewActions";
import { sentComment } from "./sentComment";

export function PrPreviewFooterActions({
	comments,
	cwd,
	onDecision,
	chain,
	newPr,
	canStart,
	startOrigin,
	onChainChange,
}: Pick<
	PrPreviewFooterProps,
	| "comments"
	| "cwd"
	| "onDecision"
	| "chain"
	| "newPr"
	| "canStart"
	| "startOrigin"
	| "onChainChange"
>) {
	const sent = () => comments.map(sentComment);
	return (
		<PrPreviewActions
			commentCount={comments.length}
			chain={chain}
			newPr={newPr}
			canStart={canStart}
			startOrigin={startOrigin}
			onChainChange={onChainChange}
			onApprove={() => onDecision("approve", sent())}
			cwd={cwd}
			onApproveAndStart={(startOn, yolo) =>
				onDecision("approve", sent(), startOn ?? true, yolo)
			}
			onReject={() => onDecision("reject", [])}
			onRequestChanges={() => onDecision("reject", sent())}
		/>
	);
}
