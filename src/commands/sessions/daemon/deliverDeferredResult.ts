import { cutLongOutput } from "./cutLongOutput";
import { isBrowserCommand } from "./isBrowserCommand";
import { closedPreviewLine } from "../shared/closedPreviewMessage";
import { daemonLog } from "./daemonLog";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { formatDeferredResult } from "./formatDeferredResult";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { DeferredResult } from "./runDeferredCommand";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deferredPreviewLabel } from "./deferredPreviewLabel";
import { deliverToSession } from "./deliverToSession";
import { holdClosedPreviewNote } from "./holdClosedPreviewNote";
import { killedByDaemonRestart } from "./SessionInterruption";
import { openPreviewsClosing } from "./openPreviewsClosing";
import { untrackDeferredCommand } from "./trackDeferredCommand";
import { withheldResultReason } from "./withheldResultReason";

export function deliverDeferredResult(
	m: DeferredDeliveryHost,
	id: string,
	command: PendingDeferredCommand,
	result: DeferredResult,
): void {
	const name = deferredCommandLabel(command.argv);
	const label = `defer-command ${name}: session ${id} exit ${result.exitCode}`;
	const session = m.session(id);
	if (session && killedByDaemonRestart(session.interrupted)) {
		daemonLog(`${label} killed by the daemon restart; left pending`);
		return;
	}
	if (session) untrackDeferredCommand(session, command);
	const withheld = withheldResultReason(command, result);
	if (withheld) {
		daemonLog(`${label} ${withheld}; nothing delivered`);
		return;
	}
	const closing = () => openPreviewsClosing(m.session(id), command.ref);
	if (isBrowserCommand(command)) {
		const shown = { ...result, output: cutLongOutput(result.output) };
		deliverToSession(m, id, formatDeferredResult(name, shown), label, closing);
		return;
	}
	const closed = closedPreviewLine(result.output);
	if (closed) {
		holdClosedPreviewNote(m, id, closed, label);
		return;
	}
	const text = formatDeferredResult(
		name,
		result,
		deferredPreviewLabel(command),
	);
	deliverToSession(m, id, text, label, closing);
}
