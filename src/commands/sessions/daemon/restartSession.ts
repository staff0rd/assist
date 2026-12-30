import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { respawnSession } from "./respawnSession";
import { respawnPlan } from "./respawnPlan";
import type { OnStatusChange } from "./types";
import { killPtyTree } from "./killPtyTree";
import { rebindAfterRespawn } from "./rebindAfterRespawn";
import { reportRestart } from "./reportRestart";

export function restartSession(
	session: Session,
	clients: Set<SessionClient>,
	onStatusChange: OnStatusChange,
	fresh = false,
	notify?: () => void,
	resumePrompt?: string,
): boolean {
	if (fresh)
		daemonLog(`session ${session.id} start-over requested: ${session.name}`);
	const plan = respawnPlan(session, fresh, resumePrompt);
	if (!plan) return false;
	const respawn = () => {
		respawnSession(
			session,
			plan.spawn,
			plan.status,
			clients,
			onStatusChange,
			notify,
		);
		if (notify) rebindAfterRespawn(session, notify, onStatusChange);
		reportRestart(session, clients, plan.resumeOutcome?.());
	};

	if (resumePrompt)
		daemonLog(
			`session ${session.id} will resume with: ${JSON.stringify(resumePrompt)}`,
		);
	const pty = session.pty;
	const alive = session.status === "running" || session.status === "waiting";
	if (pty && alive) {
		daemonLog(
			`session ${session.id} restart requested: killing running process, will resume on exit`,
		);
		session.pendingRestart = respawn;
		killPtyTree(pty);
	} else {
		respawn();
	}
	return true;
}
