import type { PricedResponse } from "../pricing/PricedResponse";
import { unpricedModels } from "../pricing/unpricedModels";
import { addPhaseTokens } from "./addPhaseTokens";
import type { Db } from "./Db";
import { phaseUsageMessages } from "./schema";
import { sumResponseUsage } from "./sumResponseUsage";

export type ResponseUsage = PricedResponse & {
	messageId: string;
	timestampMs?: number;
};

export async function recordPhaseTranscriptUsage(
	db: Db,
	itemId: number,
	phaseIdx: number,
	responses: ResponseUsage[],
): Promise<{
	tokensUp: number;
	tokensDown: number;
	unpricedModels: string[];
}> {
	const byId = new Map<string, ResponseUsage>();
	for (const r of responses) byId.set(r.messageId, r);
	const unique = [...byId.values()];
	if (unique.length === 0)
		return { tokensUp: 0, tokensDown: 0, unpricedModels: [] };

	return db.transaction(async (tx) => {
		const inserted = await tx
			.insert(phaseUsageMessages)
			.values(unique.map((r) => ({ itemId, phaseIdx, messageId: r.messageId })))
			.onConflictDoNothing()
			.returning({ messageId: phaseUsageMessages.messageId });

		const claimed = new Set(inserted.map((row) => row.messageId));
		const added = unique.filter((r) => claimed.has(r.messageId));
		const totals = sumResponseUsage(added);
		const { tokensUp, tokensDown, cacheWriteTokens, cacheReadTokens } = totals;
		if (!tokensUp && !tokensDown && !cacheWriteTokens && !cacheReadTokens)
			return { tokensUp: 0, tokensDown: 0, unpricedModels: [] };

		await addPhaseTokens(tx, itemId, phaseIdx, totals);
		return { tokensUp, tokensDown, unpricedModels: unpricedModels(added) };
	});
}
