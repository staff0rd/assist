import { daemonLog } from "./daemonLog";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { isDeferredResult } from "./isDeferredResult";
import { openPreviewsClosing } from "./openPreviewsClosing";
import type { Session } from "./types";
import { withClosing } from "./withClosing";

export function flushDeferredResults(
	session: Session,
	host: DeferredDeliveryHost,
): void {
	const pending = session.pendingDeferredResults;
	if (!pending?.length) return;
	if (session.status === "done" || session.status === "error") {
		session.pendingDeferredResults = undefined;
		daemonLog(
			`session ${session.id} ended (${session.status}); ${pending.length} deferred result(s) dropped`,
		);
		return;
	}
	if (session.status !== "waiting" || !session.pty || session.permissionActive)
		return;
	session.pendingDeferredResults = undefined;
	const closing = pending.some(isDeferredResult)
		? () => openPreviewsClosing(session)
		: undefined;
	host.io.typePrompt(session.id, withClosing(pending.join("\n\n"), closing));
	daemonLog(
		`session ${session.id} typed ${pending.length} queued deferred result(s)`,
	);
}
