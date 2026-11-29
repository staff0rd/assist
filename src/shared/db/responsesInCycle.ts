import type { UsageWindowKey } from "../usageWindowKey";
import { parseUsageWindowKey } from "../usageWindowKey";
import type { ResponseUsage } from "./recordPhaseTranscriptUsage";

const WINDOW_SECONDS = { five_hour: 5 * 3600, seven_day: 7 * 86400 } as const;

export function responsesInCycle(
	window: UsageWindowKey,
	resetsAt: number,
	responses: ResponseUsage[],
): ResponseUsage[] {
	const parsed = parseUsageWindowKey(window);
	const startMs = parsed
		? (resetsAt - WINDOW_SECONDS[parsed.window]) * 1000
		: Number.NEGATIVE_INFINITY;
	const byId = new Map<string, ResponseUsage>();
	for (const r of responses)
		if (r.timestampMs === undefined || r.timestampMs >= startMs)
			byId.set(r.messageId, r);
	return [...byId.values()];
}
