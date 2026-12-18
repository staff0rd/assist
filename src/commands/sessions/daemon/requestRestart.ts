import { randomUUID } from "node:crypto";
import { readDaemonMessage } from "./readDaemonMessage";
import type { RestartResult } from "./restartManagedSession";
import { withDaemonConnection } from "./withDaemonConnection";

const RESTART_TIMEOUT_MS = 15_000;

export function requestRestart(
	sessionId: string,
	fresh: boolean,
): Promise<RestartResult> {
	return withDaemonConnection((socket, lines) => {
		const requestId = randomUUID();
		const reply = readDaemonMessage<RestartResult>(
			lines,
			RESTART_TIMEOUT_MS,
			{ ok: false, reason: "Timed out waiting for the sessions daemon" },
			(data) =>
				data.type === "restart-result" && data.requestId === requestId
					? {
							ok: data.ok === true,
							reason: typeof data.reason === "string" ? data.reason : undefined,
						}
					: undefined,
		);
		const type = fresh ? "start-over" : "restart";
		socket.write(`${JSON.stringify({ type, sessionId, requestId })}\n`);
		return reply;
	});
}
