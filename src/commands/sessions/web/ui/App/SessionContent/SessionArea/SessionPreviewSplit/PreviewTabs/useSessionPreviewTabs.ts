import { sessionOpenPreviews } from "../../../../../../../shared/sessionOpenPreviews";
import type { SessionInfo } from "../../../../../types";
import { useSelectedPreview } from "./useSelectedPreview";
import { previewTabMarkers } from "./previewTabMarkers";

const NO_PREVIEWS: never[] = [];

/** The pane's selected preview, and its tab strip once two or more are open. */
export function useSessionPreviewTabs(session: SessionInfo | undefined) {
	const previews = session ? sessionOpenPreviews(session) : NO_PREVIEWS;
	const { selected, select } = useSelectedPreview(previews);
	const markerOf = previewTabMarkers(
		session?.id,
		previews,
		selected?.requestId,
	);
	if (!selected) return { preview: null };
	if (previews.length < 2) return { preview: selected };
	return {
		preview: selected,
		tabs: {
			previews,
			selectedId: selected.requestId,
			onSelect: select,
			markerOf,
		},
	};
}
