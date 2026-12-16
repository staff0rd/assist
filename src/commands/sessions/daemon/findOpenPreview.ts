import type { OpenPreview, Session } from "./types";

export function findOpenPreview(
	session: Session | undefined,
	requestId: unknown,
): OpenPreview | undefined {
	return session?.openPreviewEntries?.find(
		(e) => e.preview.requestId === requestId,
	);
}
