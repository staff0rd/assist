import { sendTo } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function closeSessionPreviews(
	session: Session,
	reason: string,
): boolean {
	const open = session.openPreviewEntries ?? [];
	for (const { preview, waiter } of open)
		if (waiter)
			sendTo(waiter, {
				type: "pr-decision",
				requestId: preview.requestId,
				decision: "reject",
				reason,
				dismissed: true,
			});
	const previews = [
		...open.map((e) => e.preview),
		...(session.pendingShow ? [session.pendingShow] : []),
	];
	session.openPreviewEntries = undefined;
	session.pendingShow = undefined;
	for (const p of previews)
		daemonLog(
			`pr-preview closed: id=${session.id} requestId=${p.requestId} kind=${p.kind ?? "pr"} (${reason})`,
		);
	return previews.length > 0;
}
