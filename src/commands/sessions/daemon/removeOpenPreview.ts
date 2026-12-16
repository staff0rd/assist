import type { OpenPreview, Session } from "./types";

export function removeOpenPreview(session: Session, entry: OpenPreview): void {
	const rest = (session.openPreviewEntries ?? []).filter((e) => e !== entry);
	session.openPreviewEntries = rest.length > 0 ? rest : undefined;
}
