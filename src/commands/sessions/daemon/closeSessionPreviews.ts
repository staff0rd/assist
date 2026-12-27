import { sendTo } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import type { PrPreview } from "../shared/SessionInfoBase";

export function closeSessionPreviews(
	session: Session,
	reason: string,
	which: (preview: PrPreview) => boolean = () => true,
): boolean {
	const all = session.openPreviewEntries ?? [];
	const open = all.filter((e) => which(e.preview));
	const kept = all.filter((e) => !open.includes(e));
	for (const { preview, waiter } of open)
		if (waiter)
			sendTo(waiter, {
				type: "pr-decision",
				requestId: preview.requestId,
				decision: "reject",
				reason,
				dismissed: true,
			});
	const previews = open.map((e) => e.preview);
	session.openPreviewEntries = kept.length > 0 ? kept : undefined;
	for (const p of previews)
		daemonLog(
			`pr-preview closed: id=${session.id} requestId=${p.requestId} kind=${p.kind ?? "pr"} (${reason})`,
		);
	return previews.length > 0;
}
