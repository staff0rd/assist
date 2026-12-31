import { type Column, sql } from "drizzle-orm";
import type { Db } from "./Db";
import { phaseHasTokens } from "./phaseHasTokens";
import { phaseUsage } from "./schema";

function sumIfComplete(column: Column) {
	return sql<
		number | null
	>`case when bool_or(${phaseHasTokens()} and ${column} is null) then null else sum(${column}) end`;
}

export function phaseUsageTotals(orm: Db) {
	return orm
		.select({
			itemId: phaseUsage.itemId,
			recordedPhases: sql<number>`count(*)::int`.as("recorded_phases"),
			tokensUp: sql<number>`sum(${phaseUsage.tokensUp})::bigint`.as(
				"total_tokens_up",
			),
			tokensDown: sql<number>`sum(${phaseUsage.tokensDown})::bigint`.as(
				"total_tokens_down",
			),
			cacheWriteTokens: sumIfComplete(phaseUsage.cacheWriteTokens).as(
				"total_cache_write_tokens",
			),
			cacheReadTokens: sumIfComplete(phaseUsage.cacheReadTokens).as(
				"total_cache_read_tokens",
			),
			costUsd: sumIfComplete(phaseUsage.costUsd).as("total_cost_usd"),
			activeMs: sql<number>`sum(${phaseUsage.activeMs})::bigint`.as(
				"total_active_ms",
			),
			peakContextPct: sql<number>`max(${phaseUsage.peakContextPct})`.as(
				"max_peak_context_pct",
			),
		})
		.from(phaseUsage)
		.groupBy(phaseUsage.itemId)
		.as("usage_totals");
}
