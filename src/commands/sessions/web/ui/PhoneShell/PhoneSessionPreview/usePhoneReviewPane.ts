import { useRef, useState } from "react";
import { previewPaneOptions } from "../../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/previewPaneOptions";
import { usePrPane } from "../../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane";
import { phoneReviewDecisions } from "./phoneReviewDecisions";
import { typedReason } from "./typedReason";
import type { PhonePreviewProps } from "./PhonePreviewProps";
import { usePhoneReviewClose } from "./usePhoneReviewClose";
import { usePhoneCommentComposer } from "./usePhoneCommentComposer";

export function usePhoneReviewPane({
	preview,
	session,
	sendInput,
	onDecision,
}: Pick<
	PhonePreviewProps,
	"preview" | "session" | "sendInput" | "onDecision"
>) {
	const [reason, setReason] = useState("");
	const [sending, setSending] = useState(false);
	const reasonRef = useRef<HTMLInputElement>(null);
	const options = previewPaneOptions(
		preview,
		session.id,
		session.cwd,
		(decision, details) => {
			setSending(true);
			const trimmed = typedReason(reasonRef.current, reason);
			onDecision(
				decision,
				decision === "reject" && trimmed !== ""
					? { ...details, reason: trimmed }
					: details,
			);
		},
	);
	const pane = usePrPane(options);
	const close = usePhoneReviewClose({
		requestId: preview.requestId,
		commentCount: pane.comments.length,
		reason,
		setSending,
		onDecision,
	});
	const comments = usePhoneCommentComposer(pane, {
		session,
		sendInput,
	});
	return {
		options,
		pane,
		close,
		reason,
		setReason,
		reasonRef,
		...comments,
		decisions: phoneReviewDecisions(preview, session.cwd, pane, sending),
	};
}
