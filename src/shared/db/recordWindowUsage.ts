import { and, eq, sql } from "drizzle-orm";
import type { ActiveWindow } from "../activeWindows";
import { claimWindowMessages } from "./claimWindowMessages";
import type { BacklogDatabase, Db } from "./Db";
import type { ResponseUsage } from "./recordPhaseTranscriptUsage";
import { resolveCycleResetsAt } from "./resolveCycleResetsAt";
import { responsesInCycle } from "./responsesInCycle";
import { usagePeaks } from "./schema";
import {
	type SegmentCredit,
	windowSegmentCredits,
} from "./windowSegmentCredits";

export async function recordWindowUsage(
	db: Db,
	windows: ActiveWindow[],
	responses: ResponseUsage[],
): Promise<void> {
	for (const active of windows) await recordCycleUsage(db, active, responses);
}

async function recordCycleUsage(
	db: Db,
	{ window, resetsAt }: ActiveWindow,
	responses: ResponseUsage[],
): Promise<void> {
	const cycleResetsAt = await resolveCycleResetsAt(db, window, resetsAt);
	const eligible = responsesInCycle(window, cycleResetsAt, responses);
	if (eligible.length === 0) return;
	const cycle = and(
		eq(usagePeaks.window, window),
		eq(usagePeaks.resetsAt, cycleResetsAt),
	);
	await db.transaction(async (tx) => {
		const segments = await tx
			.select({ segment: usagePeaks.segment, createdAt: usagePeaks.createdAt })
			.from(usagePeaks)
			.where(cycle)
			.orderBy(usagePeaks.segment);
		if (segments.length === 0) return;
		const fresh = await claimWindowMessages(tx, window, eligible);
		for (const [segment, credit] of windowSegmentCredits(segments, fresh))
			await creditSegment(tx, cycle, segment, credit);
	});
}

function creditSegment(
	tx: BacklogDatabase,
	cycle: ReturnType<typeof and>,
	segment: number,
	{ tokensUp, tokensDown, cacheWriteTokens, cacheReadTokens }: SegmentCredit,
) {
	return tx
		.update(usagePeaks)
		.set({
			tokensUp: sql`${usagePeaks.tokensUp} + ${tokensUp}`,
			tokensDown: sql`${usagePeaks.tokensDown} + ${tokensDown}`,
			cacheWriteTokens: sql`coalesce(${usagePeaks.cacheWriteTokens}, 0) + ${cacheWriteTokens}`,
			cacheReadTokens: sql`coalesce(${usagePeaks.cacheReadTokens}, 0) + ${cacheReadTokens}`,
		})
		.where(and(cycle, eq(usagePeaks.segment, segment)));
}
