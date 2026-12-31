export type ItemUsageSummaryRow = {
	id: number;
	origin: string;
	type: string;
	name: string;
	status: string;
	phaseCount: number;
	recordedPhases: number;
	tokensUp: number;
	tokensDown: number;
	cacheWriteTokens: number | null;
	cacheReadTokens: number | null;
	costUsd: number | null;
	activeMs: number;
	peakContextPct: number;
	lastPhaseAt: string | null;
};

type QueriedRow = Omit<
	ItemUsageSummaryRow,
	"phaseCount" | "lastPhaseAt" | "recordedPhases"
> & {
	phaseCount: number | null;
	recordedPhases: number | null;
	lastPhaseAt: string | null;
};

function numberOrNull(value: number | null): number | null {
	return value === null ? null : Number(value);
}

export function toItemUsageSummary(row: QueriedRow): ItemUsageSummaryRow {
	return {
		...row,
		phaseCount: row.phaseCount ?? 0,
		recordedPhases: Number(row.recordedPhases),
		tokensUp: Number(row.tokensUp),
		tokensDown: Number(row.tokensDown),
		cacheWriteTokens: numberOrNull(row.cacheWriteTokens),
		cacheReadTokens: numberOrNull(row.cacheReadTokens),
		costUsd: numberOrNull(row.costUsd),
		activeMs: Number(row.activeMs),
		peakContextPct: Number(row.peakContextPct),
		lastPhaseAt: row.lastPhaseAt ?? null,
	};
}
