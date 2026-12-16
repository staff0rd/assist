import type { Session } from "./types";

export function sessionPreviewInfo(session: Session) {
	const openPreviews = session.openPreviewEntries?.map((e) => e.preview);
	return {
		openPreviews,
		pendingPrPreview: openPreviews?.[0] ?? session.pendingShow,
		pendingShow: openPreviews ? session.pendingShow : undefined,
	};
}
