import { daemonLog } from "../daemonLog";
import type { Session } from "../types";
import { autopilotScheduler } from "./autopilotScheduler";

/** Hand a finished run's root over to the user who restarted it, so autopilot no longer closes it. */
export function markRestartedRoot(session: Session | undefined): void {
	if (!session || session.autopilot !== session.id) return;
	if (session.userRestarted || autopilotScheduler.isCurrentRun(session.id))
		return;
	session.userRestarted = true;
	daemonLog(
		`autopilot: session ${session.id} was restarted by the user after its run finished; leaving it open`,
	);
}
