import type { ClientRequestTiming } from "../../../shared/ClientTiming";
import { isClientTimingEnabled } from "./isClientTimingEnabled";
import { queueClientTimingReport } from "./queueClientTimingReport";
import { reportBodyDone } from "./reportBodyDone";
import { withRequestId } from "./withRequestId";

type RequestTiming = {
	path: string;
	received(res: Response): void;
	failed(outcome: "network-error" | "timeout", error: string): void;
};

export function startRequestTiming(
	path: string,
	method: string | undefined,
): RequestTiming | undefined {
	if (!isClientTimingEnabled()) return undefined;
	const tagged = withRequestId(path);
	const startedAt = performance.now();
	const elapsed = () => Math.round(performance.now() - startedAt);
	const base = {
		kind: "request" as const,
		rid: tagged.rid,
		at: new Date().toISOString(),
		method: (method ?? "GET").toUpperCase(),
		path,
	};
	const report = (rest: Omit<ClientRequestTiming, keyof typeof base>) =>
		queueClientTimingReport({ ...base, ...rest });
	return {
		path: tagged.path,
		received: (res) => reportBodyDone(res, elapsed, report),
		failed: (outcome, error) => report({ doneMs: elapsed(), outcome, error }),
	};
}
