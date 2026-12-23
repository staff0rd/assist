import { useCloseWithComments } from "../../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/useCloseWithComments";
import { useReportUnsentText } from "../../App/SessionContent/useReportUnsentText";
import type { PhonePreviewProps } from "./PhonePreviewProps";

export function usePhoneReviewClose({
	requestId,
	commentCount,
	reason,
	setSending,
	onDecision,
}: {
	requestId: string;
	commentCount: number;
	reason: string;
	setSending: (sending: boolean) => void;
	onDecision: PhonePreviewProps["onDecision"];
}) {
	const close = useCloseWithComments(
		requestId,
		commentCount,
		(decision, details) => {
			const sent = onDecision(decision, details) !== false;
			setSending(sent);
			return sent;
		},
	);
	useReportUnsentText(reason.trim() ? "your reason" : undefined);
	return close;
}
