import { requestDaemonReply } from "../daemon/requestDaemonReply";

type DaemonSessionLiveness = "live" | "not-live" | "unreachable";

// Long enough to outlast a multi-second daemon event-loop stall (e.g. a link
// history push); the socket connects at once, so the reply arrives when the
// loop unblocks.
const LIVE_TIMEOUT_MS = 15_000;

export async function daemonSessionLiveness(
	sessionId: string,
): Promise<DaemonSessionLiveness> {
	const reply = await requestDaemonReply<{ live?: boolean }>(
		{ type: "session-live", sessionId },
		"session-live",
		LIVE_TIMEOUT_MS,
	);
	if (!reply) return "unreachable";
	return reply.live === true ? "live" : "not-live";
}
