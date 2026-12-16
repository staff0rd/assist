import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function markResumedOverPreview(session: Session): void {
	const ids = (session.openPreviewEntries ?? [])
		.filter((e) => e.preview.kind !== "show")
		.map((e) => e.preview.requestId);
	if (ids.length === 0) return;
	const marked = session.resumedOverPreviews ?? [];
	if (ids.every((id) => marked.includes(id))) return;
	session.resumedOverPreviews = ids;
	daemonLog(
		`pr-preview resumed over: id=${session.id} requestIds=${ids.join(",")}`,
	);
}
