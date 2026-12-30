import { type SessionClient, sendTo } from "./broadcast";
import { routeToLinkedSession } from "./links/routeToLinkedSession";
import type { Handler } from "./routed";
import type { RestartResult } from "./restartManagedSession";

type Msg = Record<string, unknown>;

function replyTo(
	client: SessionClient,
	requestId: unknown,
	result: RestartResult,
) {
	if (!result.ok && result.reason)
		sendTo(client, { type: "error", message: result.reason });
	if (typeof requestId === "string")
		sendTo(client, { type: "restart-result", requestId, ...result });
}

export function restartHandler(fresh: boolean): Handler {
	return (client, m, data) => {
		const d = routeToLinkedSession(client, m.links, data, (sessionId, reason) =>
			unreachable(
				data.requestId,
				`Cannot reach session ${sessionId}: ${reason}`,
			),
		);
		if (!d) return;
		const keepYolo = d.keepYolo === true;
		replyTo(
			client,
			d.requestId,
			m.restart(String(d.sessionId), fresh, keepYolo),
		);
	};
}

function unreachable(requestId: unknown, reason: string): Msg {
	return typeof requestId === "string"
		? { type: "restart-result", requestId, ok: false, reason }
		: { type: "error", message: reason };
}
