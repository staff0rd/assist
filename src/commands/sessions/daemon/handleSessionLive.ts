import type { SessionBacklogPhase } from "../shared/SessionBacklogPhase";
import { isReviewBacklogPhase } from "../shared/isReviewBacklogPhase";
import { sendTo } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import type { Handler } from "./routed";

function backlogPhaseOf(session: Session): SessionBacklogPhase | undefined {
	const activity = session.activity;
	if (activity?.kind !== "backlog") return undefined;
	if (activity.itemId == null || activity.phase == null) return undefined;
	return {
		itemId: activity.itemId,
		phase: activity.phase,
		phaseName: activity.phaseName,
		totalPhases: activity.totalPhases,
	};
}

/** Whether a session is live, with the backlog phase it is running. */
export const handleSessionLive: Handler = (client, manager, data) => {
	const id = String(data.sessionId);
	const session = manager.session(id);
	if (!session) {
		daemonLog(`session-live: unknown session id=${id}`);
		sendTo(client, { type: "session-live", live: false });
		return;
	}
	const backlogPhase = backlogPhaseOf(session);
	if (
		data.askCheck === true &&
		backlogPhase &&
		!isReviewBacklogPhase(backlogPhase)
	)
		daemonLog(
			`session-live: refused ask-check id=${id} item=a${backlogPhase.itemId} phase=${backlogPhase.phase}/${backlogPhase.totalPhases ?? "?"} (${backlogPhase.phaseName ?? "unnamed"}), not Review`,
		);
	sendTo(client, { type: "session-live", live: true, backlogPhase });
};
