import { apiUrl } from "./apiUrl";
import { markReported } from "./clientFailures/markReported";
import { requestFailureRecorder } from "./clientFailures/requestFailureRecorder";
import type { ProxyBlipGate } from "./createProxyBlipGate";
import { startRequestTiming } from "./clientTimings/startRequestTiming";
import { failedResponseError } from "./failedResponseError";
import { timeoutSignal } from "./timeoutSignal";

const DEFAULT_TIMEOUT_MS = 30_000;

type ApiFetchInit = RequestInit & {
	timeoutMs?: number;
	capture?: boolean;
	blipGate?: ProxyBlipGate;
};

function isTimeout(reason: unknown): boolean {
	return reason instanceof DOMException && reason.name === "TimeoutError";
}

export async function apiFetch(
	path: string,
	init: ApiFetchInit = {},
): Promise<Response> {
	const {
		timeoutMs = DEFAULT_TIMEOUT_MS,
		capture = true,
		blipGate,
		signal: callerSignal,
		...rest
	} = init;
	const { signal, clear } = timeoutSignal(callerSignal, timeoutMs);
	const record = requestFailureRecorder(path, rest.method, capture);
	const timing = startRequestTiming(path, rest.method);
	try {
		const res = await fetch(apiUrl(timing?.path ?? path), { ...rest, signal });
		timing?.received(res);
		if (res.ok) blipGate?.reset();
		else if (blipGate?.shouldRecord(res.status) ?? true)
			record({ status: res.status, error: await failedResponseError(res) });
		return res;
	} catch (error) {
		const reason = signal.aborted ? signal.reason : error;
		if (!signal.aborted || isTimeout(reason)) {
			const message = reason instanceof Error ? reason.message : String(reason);
			timing?.failed(signal.aborted ? "timeout" : "network-error", message);
			record({ error: message });
			markReported(reason);
		}
		throw reason;
	} finally {
		clear();
	}
}
