import { sql } from "drizzle-orm";
import { addToRecorded } from "./addToRecorded";
import type { BacklogDatabase } from "./Db";
import { phaseUsage } from "./schema";
import type { ResponseUsageTotals } from "./sumResponseUsage";

export async function addPhaseTokens(
	db: BacklogDatabase,
	itemId: number,
	phaseIdx: number,
	totals: ResponseUsageTotals,
): Promise<void> {
	await db
		.insert(phaseUsage)
		.values({ itemId, phaseIdx, ...totals })
		.onConflictDoUpdate({
			target: [phaseUsage.itemId, phaseUsage.phaseIdx],
			set: {
				tokensUp: sql`${phaseUsage.tokensUp} + excluded.tokens_up`,
				tokensDown: sql`${phaseUsage.tokensDown} + excluded.tokens_down`,
				cacheWriteTokens: addToRecorded(
					phaseUsage.cacheWriteTokens,
					sql`excluded.cache_write_tokens`,
				),
				cacheReadTokens: addToRecorded(
					phaseUsage.cacheReadTokens,
					sql`excluded.cache_read_tokens`,
				),
				costUsd: addToRecorded(phaseUsage.costUsd, sql`excluded.cost_usd`),
			},
		});
}
