import { addPhaseTokens } from "./addPhaseTokens";
import type { Db } from "./Db";
import { phaseUsageMessages } from "./schema";
import { type ResponseTokens, sumResponseUsage } from "./sumResponseUsage";

export type ResponseUsage = ResponseTokens & {
	messageId: string;
	timestampMs?: number;
};

export async function recordPhaseTranscriptUsage(
	db: Db,
	itemId: number,
	phaseIdx: number,
	responses: ResponseUsage[],
): Promise<{ tokensUp: number; tokensDown: number }> {
	const byId = new Map<string, ResponseUsage>();
	for (const r of responses) byId.set(r.messageId, r);
	const unique = [...byId.values()];
	if (unique.length === 0) return { tokensUp: 0, tokensDown: 0 };

	return db.transaction(async (tx) => {
		const inserted = await tx
			.insert(phaseUsageMessages)
			.values(unique.map((r) => ({ itemId, phaseIdx, messageId: r.messageId })))
			.onConflictDoNothing()
			.returning({ messageId: phaseUsageMessages.messageId });

		const claimed = new Set(inserted.map((row) => row.messageId));
		const totals = sumResponseUsage(
			unique.filter((r) => claimed.has(r.messageId)),
		);
		const { tokensUp, tokensDown, cacheWriteTokens, cacheReadTokens } = totals;
		if (!tokensUp && !tokensDown && !cacheWriteTokens && !cacheReadTokens)
			return { tokensUp: 0, tokensDown: 0 };

		await addPhaseTokens(tx, itemId, phaseIdx, totals);
		return { tokensUp, tokensDown };
	});
}
