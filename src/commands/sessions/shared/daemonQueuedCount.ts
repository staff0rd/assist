import { requestDaemonReply } from "../daemon/requestDaemonReply";

const QUEUED_TIMEOUT_MS = 15_000;

/** Messages queued for a session in the daemon, or undefined when the daemon is unreachable. */
export async function daemonQueuedCount(
	sessionId: string,
): Promise<number | undefined> {
	const reply = await requestDaemonReply<{ count?: number }>(
		{ type: "session-queued", sessionId },
		"session-queued",
		QUEUED_TIMEOUT_MS,
	);
	return typeof reply?.count === "number" ? reply.count : undefined;
}
