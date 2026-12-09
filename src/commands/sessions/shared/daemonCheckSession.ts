import { requestDaemonReply } from "../daemon/requestDaemonReply";
import type { SessionBacklogPhase } from "./SessionBacklogPhase";

type DaemonCheckSession = {
	liveness: "live" | "not-live" | "unreachable";
	backlogPhase?: SessionBacklogPhase;
};

const CHECK_TIMEOUT_MS = 15_000;

/** Whether the daemon has the session live, and the backlog phase it is running. */
export async function daemonCheckSession(
	sessionId: string,
): Promise<DaemonCheckSession> {
	const reply = await requestDaemonReply<{
		live?: boolean;
		backlogPhase?: SessionBacklogPhase;
	}>(
		{ type: "session-live", sessionId, askCheck: true },
		"session-live",
		CHECK_TIMEOUT_MS,
	);
	if (!reply) return { liveness: "unreachable" };
	if (reply.live !== true) return { liveness: "not-live" };
	return { liveness: "live", backlogPhase: reply.backlogPhase };
}
