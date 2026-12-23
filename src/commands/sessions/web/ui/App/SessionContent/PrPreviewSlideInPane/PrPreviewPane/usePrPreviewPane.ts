import type { PrPreviewPaneProps } from "../PrPreviewPaneProps";
import { previewFooterProps } from "./previewFooterProps";
import { previewPaneOptions } from "./previewPaneOptions";
import { previewRuleActions } from "./previewRuleActions";
import { useCloseWithComments } from "./useCloseWithComments";
import { usePreviewCommentSender } from "./usePreviewCommentSender";
import { usePrPane } from "./usePrPane";

export function usePrPreviewPane({
	preview,
	session,
	sessionId,
	cwd,
	sendInput,
	onDecision,
}: PrPreviewPaneProps) {
	const options = previewPaneOptions(preview, sessionId, cwd, onDecision);
	const { isPr, screenshots, editable } = options;
	const pane = usePrPane(options);
	const quote = pane.pending?.quote;
	const close = useCloseWithComments(
		preview.requestId,
		pane.comments.length,
		onDecision,
	);
	const sender = usePreviewCommentSender(
		session,
		sendInput,
		quote,
		pane.onCancel,
	);
	const footer = previewFooterProps({
		preview,
		pane,
		cwd,
		isPr,
		editable,
		sender,
		...previewRuleActions(sessionId, sendInput, quote, pane.onCancel),
	});

	return { pane, sender, footer, close, screenshots };
}
