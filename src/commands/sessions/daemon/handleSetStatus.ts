import { type SessionClient, sendTo } from "./broadcast";
import type { SessionStatus } from "./createSession";
import { daemonLog } from "./daemonLog";
import type { SessionManager } from "./SessionManager";
import { promptContextFor } from "./promptContextFor";

type Msg = Record<string, unknown>;

export function handleSetStatus(
	client: SessionClient,
	m: SessionManager,
	d: Msg,
): void {
	daemonLog(
		`set-status received: id=${d.sessionId} status=${d.status}${d.source ? ` source=${d.source}` : ""}`,
	);
	if (m.links.route(client, d)) return;
	m.setStatus({
		id: d.sessionId as string,
		status: d.status as SessionStatus,
		source: d.source as string | undefined,
		claudeSessionId: d.claudeSessionId as string | undefined,
	});
	if (!d.ack) return;
	const session =
		d.source === "prompt" ? m.session(d.sessionId as string) : undefined;
	const hadNotes = session?.closedPreviewNotes !== undefined;
	const promptContext = promptContextFor(session);
	sendTo(client, { type: "ack", sessionId: d.sessionId, promptContext });
	if (hadNotes) m.update(() => true);
}
