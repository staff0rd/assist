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

/** Whether a session is live for `ask-check`, with the backlog phase it is running. */
export const handleCheckSession: Handler = (client, manager, data) => {
	const id = String(data.sessionId);
	const session = manager.session(id);
	if (!session) {
		daemonLog(`check-session: unknown session id=${id}`);
		sendTo(client, { type: "check-session", live: false });
		return;
	}
	const backlogPhase = backlogPhaseOf(session);
	if (backlogPhase && !isReviewBacklogPhase(backlogPhase))
		daemonLog(
			`check-session: refused ask-check id=${id} item=a${backlogPhase.itemId} phase=${backlogPhase.phase}/${backlogPhase.totalPhases ?? "?"} (${backlogPhase.phaseName ?? "unnamed"}), not Review`,
		);
	sendTo(client, { type: "check-session", live: true, backlogPhase });
};
