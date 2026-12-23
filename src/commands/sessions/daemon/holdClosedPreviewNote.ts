import { daemonLog } from "./daemonLog";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";

export function holdClosedPreviewNote(
	m: DeferredDeliveryHost,
	id: string,
	note: string,
	label: string,
): void {
	const session = m.session(id);
	if (!session?.pty || session.status === "done") {
		daemonLog(`${label} closed without a decision; session is gone`);
		return;
	}
	session.closedPreviewNotes = [...(session.closedPreviewNotes ?? []), note];
	m.update(() => true);
	daemonLog(
		`${label} closed without a decision; note held for the next message`,
	);
}
