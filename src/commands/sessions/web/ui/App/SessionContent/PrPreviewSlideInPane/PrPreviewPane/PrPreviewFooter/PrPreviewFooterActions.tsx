import type { PrPreviewFooterProps } from "../PrPreviewFooterProps";
import { PrPreviewActions } from "./PrPreviewActions";
import { sentComment } from "./sentComment";

export function PrPreviewFooterActions({
	comments,
	cwd,
	onDecision,
	chain,
	newPr,
	approveText,
	canStart,
	startOrigin,
	onChainChange,
	alsoToChannel,
	onAlsoToChannelChange,
	newSessionSettings,
	onNewSessionSettingsChange,
	newSessionNode,
	newSessionHarness,
}: Pick<
	PrPreviewFooterProps,
	| "comments"
	| "cwd"
	| "onDecision"
	| "chain"
	| "newPr"
	| "approveText"
	| "canStart"
	| "startOrigin"
	| "onChainChange"
	| "alsoToChannel"
	| "onAlsoToChannelChange"
	| "newSessionSettings"
	| "onNewSessionSettingsChange"
	| "newSessionNode"
	| "newSessionHarness"
>) {
	const sent = () => comments.map(sentComment);
	return (
		<PrPreviewActions
			commentCount={comments.length}
			chain={chain}
			newPr={newPr}
			approveText={approveText}
			canStart={canStart}
			startOrigin={startOrigin}
			onChainChange={onChainChange}
			alsoToChannel={alsoToChannel}
			onAlsoToChannelChange={onAlsoToChannelChange}
			newSessionSettings={newSessionSettings}
			onNewSessionSettingsChange={onNewSessionSettingsChange}
			onApprove={() => onDecision("approve", sent())}
			cwd={cwd}
			newSessionNode={newSessionNode}
			newSessionHarness={newSessionHarness}
			onApproveAndStart={(startOn, yolo) =>
				onDecision("approve", sent(), startOn ?? true, yolo)
			}
			onReject={() => onDecision("reject", [])}
			onRequestChanges={() => onDecision("reject", sent())}
		/>
	);
}
