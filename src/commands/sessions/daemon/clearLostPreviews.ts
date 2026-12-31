import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

/** Drops the previews whose waiting command disconnected. */
export function clearLostPreviews(
	sessions: Map<string, Session>,
	notify: () => void,
	client: SessionClient,
): void {
	for (const session of sessions.values()) {
		const open = session.openPreviewEntries ?? [];
		const lost = open.filter((e) => e.waiter === client);
		if (lost.length === 0) continue;
		const rest = open.filter((e) => e.waiter !== client);
		session.openPreviewEntries = rest.length > 0 ? rest : undefined;
		for (const { preview } of lost)
			daemonLog(
				`pr-preview cleared: id=${session.id} requestId=${preview.requestId} (waiting client disconnected)`,
			);
		notify();
	}
}
