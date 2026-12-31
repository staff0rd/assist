import { sendTo } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { findOpenPreview } from "./findOpenPreview";
import { logPrDecision } from "./logPrDecision";
import { prDecisionMessage } from "./prDecisionMessage";
import { recordPaneEcho } from "./recordPaneEcho";
import { refusesDecision } from "./refusesDecision";
import { removeOpenPreview } from "./removeOpenPreview";
import { settleNewSessionSettings } from "./settleNewSessionSettings";
import { withAutoStart } from "./withAutoStart";
import { withDocsApproval } from "./withDocsApproval";

type Msg = Record<string, unknown>;

export function decidePrPreview(
	sessions: Map<string, Session>,
	notify: () => void,
	received: Msg,
): void {
	const id = received.sessionId as string;
	const requestId = received.requestId as string;
	const session = sessions.get(id);
	const entry = findOpenPreview(session, requestId);
	if (!session || !entry) {
		daemonLog(
			`pr-decision for stale/unknown preview id=${id} requestId=${requestId} (ignoring)`,
		);
		return;
	}
	if (entry.preview.kind === "show") {
		daemonLog(`pr-preview show closed: id=${id} requestId=${requestId}`);
		removeOpenPreview(session, entry);
		notify();
		return;
	}
	const started = withAutoStart(session, entry.preview, received);
	if (refusesDecision(entry.preview, started)) {
		daemonLog(
			`pr-decision refused: id=${id} requestId=${requestId} only the user can answer a browser request`,
		);
		return;
	}
	const d = withDocsApproval(entry.preview, started);
	logPrDecision(id, requestId, d);
	settleNewSessionSettings(session, entry.preview, d);
	recordPaneEcho(session, entry.preview, d);
	if (entry.waiter) sendTo(entry.waiter, prDecisionMessage(requestId, d));
	removeOpenPreview(session, entry);
	notify();
}
