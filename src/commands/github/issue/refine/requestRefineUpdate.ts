import { randomUUID } from "node:crypto";
import { readDaemonMessage } from "../../../sessions/daemon/readDaemonMessage";
import type { TypePromptReply } from "../../../sessions/daemon/typePromptReply";
import { withDaemonConnection } from "../../../sessions/daemon/withDaemonConnection";
import type { RefineCriterionUpdate } from "../../../sessions/shared/RefineCriterionUpdate";

const UPDATE_TIMEOUT_MS = 10_000;

export function requestRefineUpdate(
	sessionId: string,
	update: Omit<RefineCriterionUpdate, "id">,
): Promise<TypePromptReply> {
	return withDaemonConnection((socket, lines) => {
		const requestId = randomUUID();
		const reply = readDaemonMessage<TypePromptReply>(
			lines,
			UPDATE_TIMEOUT_MS,
			{ ok: false, message: "Timed out waiting for the sessions daemon" },
			(data) =>
				data.type === "refine-update-result" && data.requestId === requestId
					? { ok: data.ok === true, message: String(data.message ?? "") }
					: undefined,
		);
		socket.write(
			`${JSON.stringify({ type: "refine-update", sessionId, requestId, ...update })}\n`,
		);
		return reply;
	});
}
