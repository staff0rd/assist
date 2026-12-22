import { announceFreshRestart } from "./announceFreshRestart";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function reportRestart(
	session: Session,
	clients: Set<SessionClient>,
	outcome?: { id?: string; reason?: string },
): void {
	const resume: { id?: string; reason?: string } = outcome ?? {
		id: session.claudeSessionId,
	};
	if (resume.reason && session.pty)
		announceFreshRestart(session, clients, resume.reason);
	daemonLog(
		`session ${session.id} restarted (${resume.id ? `resume ${resume.id}` : `fresh${resume.reason ? `: ${resume.reason}` : ""}`}): ${session.name}`,
	);
}
