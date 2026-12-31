import type { ItemUsageJoins } from "./itemUsageOrderBy";
import { items } from "./schema";

export function itemUsageColumns({
	totals,
	planned,
	lastPhase,
}: ItemUsageJoins) {
	return {
		id: items.id,
		origin: items.origin,
		type: items.type,
		name: items.name,
		status: items.status,
		phaseCount: planned.count,
		recordedPhases: totals.recordedPhases,
		tokensUp: totals.tokensUp,
		tokensDown: totals.tokensDown,
		cacheWriteTokens: totals.cacheWriteTokens,
		cacheReadTokens: totals.cacheReadTokens,
		costUsd: totals.costUsd,
		activeMs: totals.activeMs,
		peakContextPct: totals.peakContextPct,
		lastPhaseAt: lastPhase.atIso,
	};
}
