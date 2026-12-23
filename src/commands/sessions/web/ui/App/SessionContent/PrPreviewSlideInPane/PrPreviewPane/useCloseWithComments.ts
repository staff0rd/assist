import { closedPreviewDetails } from "../../closedPreviewDetails";
import { useReportUnsentText } from "../../useReportUnsentText";
import type { PrPreviewPaneProps } from "../PrPreviewPaneProps";
import { clearPersistedComments } from "./PersistedComment";

export function useCloseWithComments(
	requestId: string,
	count: number,
	onDecision: PrPreviewPaneProps["onDecision"],
) {
	useReportUnsentText(
		count > 0 ? `${count} comment${count === 1 ? "" : "s"}` : undefined,
	);
	return () => {
		if (onDecision("reject", closedPreviewDetails()) !== false)
			clearPersistedComments(requestId);
	};
}
