import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";

export type SpawnResult = string | { error: string };

export function replyCreated(
	client: SessionClient,
	d: Record<string, unknown>,
	isNew: boolean,
	result: SpawnResult,
): void {
	const traceId = typeof d.traceId === "string" ? d.traceId : undefined;
	if (typeof result !== "string") {
		sendTo(client, {
			type: "error",
			message: result.error,
			requestType: d.type,
			traceId,
		});
		return;
	}
	sendTo(client, { type: "created", sessionId: result, isNew, traceId });
}

export function replyCreateFailed(
	client: SessionClient,
	d: Record<string, unknown>,
	isNew: boolean,
	error: unknown,
): void {
	const reason = error instanceof Error ? error.message : String(error);
	daemonLog(`${d.type} failed: ${reason}`);
	replyCreated(client, d, isNew, { error: `${d.type} failed: ${reason}` });
}
