import type { PrPreview } from "../../../../../../../../../shared/SessionInfoBase";
import type { PreviewCloseState } from "../../../../../usePreviewCloseContext";
import type { PreviewTabsProps } from "../../../PreviewTabs";
import { hasSavedComments } from "./hasSavedComments";

export function previewTabHandlers(
	tabs: PreviewTabsProps,
	shown: PrPreview,
	closing: PreviewCloseState,
	close: (requestId: string) => void,
) {
	const hasUnsent = (requestId: string) => {
		if (requestId === shown.requestId) return closing.unsent !== undefined;
		const preview = tabs.previews.find((p) => p.requestId === requestId);
		return preview !== undefined && hasSavedComments(preview);
	};
	return {
		onSelect: (requestId: string) => {
			closing.ask(undefined);
			tabs.onSelect(requestId);
		},
		onClose: (requestId: string) => {
			if (!hasUnsent(requestId)) return close(requestId);
			tabs.onSelect(requestId);
			closing.ask(requestId);
		},
	};
}
