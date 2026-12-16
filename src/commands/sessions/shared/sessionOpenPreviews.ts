import type { PrPreview } from "./SessionInfoBase";

/** The session's open decision previews, newest first. Falls back to the
 * single `pendingPrPreview` a node from before preview tabs reports. */
export function sessionOpenPreviews(session: {
	openPreviews?: PrPreview[];
	pendingPrPreview?: PrPreview;
}): PrPreview[] {
	if (session.openPreviews) return session.openPreviews;
	const single = session.pendingPrPreview;
	return single && single.kind !== "show" ? [single] : [];
}
