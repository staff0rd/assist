import { sessionOpenPreviews } from "../../../../../../../shared/sessionOpenPreviews";
import type { SessionInfo } from "../../../../../types";
import { useSelectedPreview } from "./useSelectedPreview";

const NO_PREVIEWS: never[] = [];

/** The pane's selected preview, the show stacked over it and its tab strip. */
export function useSessionPreviewTabs(session: SessionInfo | undefined) {
	const previews = session ? sessionOpenPreviews(session) : NO_PREVIEWS;
	const { selected, select } = useSelectedPreview(previews);
	if (!selected)
		return {
			preview: session?.pendingPrPreview ?? session?.pendingShow ?? null,
		};
	return {
		preview: selected,
		stackedShow: session?.pendingShow,
		tabs: { previews, selectedId: selected.requestId, onSelect: select },
	};
}
