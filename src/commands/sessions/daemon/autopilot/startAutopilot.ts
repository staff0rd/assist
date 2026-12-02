import { resolveNodeName } from "../../shared/resolveNodeName";
import type { SessionManager } from "../SessionManager";
import { restoredSessionIds } from "../restoredSessionIds";
import { autopilotScheduler } from "./autopilotScheduler";
import { autopilotHoldDeps } from "./autopilotHoldDeps";
import { autopilotSessionDeps } from "./autopilotSessionDeps";
import { closeIdleAutopilotRoots } from "./closeIdleAutopilotRoots";
import { loadItemStatuses } from "./loadItemStatuses";
import { notifyAutopilotPaused } from "./notifyAutopilotPaused";
import { promptAutopilotSession } from "./promptAutopilotSession";

export function startAutopilot(manager: SessionManager): () => void {
	return autopilotScheduler.start(
		{
			localNode: resolveNodeName,
			...autopilotSessionDeps(manager),
			...autopilotHoldDeps(manager),
			stopSession: (sessionId) => manager.dismissSession(sessionId),
			promptSession: (sessionId, text) =>
				promptAutopilotSession(manager, sessionId, text),
			itemStatuses: loadItemStatuses,
			notify: notifyAutopilotPaused,
			usageLevels: (harness) => manager.clients.usageLevels(harness),
			launch: ({ cwd, prompt, harness, model }) =>
				manager.spawn({ prompt, cwd, harness, model }, { autopilot: true }),
			closeIdle: (keep) =>
				closeIdleAutopilotRoots(
					manager.autopilotSessions(),
					(id) => manager.dismissSession(id),
					keep,
				),
		},
		restoredSessionIds,
	);
}
