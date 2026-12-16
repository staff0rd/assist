import type { Session } from "./types";

export function sessionPreviewInfo(session: Session) {
	const openPreviews = session.openPreviewEntries?.map((e) => e.preview);
	const decision = openPreviews?.find((p) => p.kind !== "show");
	const show = openPreviews?.find((p) => p.kind === "show");
	return {
		openPreviews,
		pendingPrPreview: decision ?? show,
		pendingShow: decision ? show : undefined,
	};
}
