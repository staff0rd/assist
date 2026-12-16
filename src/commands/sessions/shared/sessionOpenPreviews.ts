import type { PrPreview } from "./SessionInfoBase";

/** The session's open preview tabs (decisions and shows), newest first. Falls
 * back to the single `pendingPrPreview` and `pendingShow` a node from before
 * preview tabs reports. */
export function sessionOpenPreviews(session: {
	openPreviews?: PrPreview[];
	pendingPrPreview?: PrPreview;
	pendingShow?: PrPreview;
}): PrPreview[] {
	if (session.openPreviews) return session.openPreviews;
	return [session.pendingShow, session.pendingPrPreview].filter(
		(p): p is PrPreview => p !== undefined,
	);
}
