import type { OpenPreview, Session } from "./types";

export function findReplaceablePreview(
	session: Session,
	previewKey: string | undefined,
): OpenPreview | undefined {
	return session.openPreviewEntries?.find(
		(e) => e.preview.kind !== "show" && e.previewKey === previewKey,
	);
}
