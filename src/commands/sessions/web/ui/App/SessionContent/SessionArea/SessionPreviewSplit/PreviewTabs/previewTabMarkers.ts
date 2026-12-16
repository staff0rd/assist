import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";

export type PreviewTabMarker = "unseen" | "revised";

/* why: module scope so the markers survive switching sessions, which remounts
 * the pane; requestIds are unique, so one set serves every session. */
const viewed = new Set<string>();
const seenSessions = new Set<string>();

/** Marks a tab unseen (new) or revised (superseded in place) until it is
 * selected. Previews already open when a session is first shown count as
 * viewed, so a reload doesn't light every tab. */
export function previewTabMarkers(
	sessionId: string | undefined,
	previews: PrPreview[],
	selectedId: string | undefined,
) {
	if (sessionId !== undefined && !seenSessions.has(sessionId)) {
		seenSessions.add(sessionId);
		for (const p of previews) viewed.add(p.requestId);
	}
	if (selectedId !== undefined) viewed.add(selectedId);
	return (preview: PrPreview): PreviewTabMarker | undefined => {
		if (viewed.has(preview.requestId)) return undefined;
		return preview.supersedes ? "revised" : "unseen";
	};
}
