import type { UsageWindowKey } from "../usageWindowKey";
import type { BacklogDatabase } from "./Db";
import type { ResponseUsage } from "./recordPhaseTranscriptUsage";
import { windowUsageMessages } from "./schema";

const CHUNK = 1000;

export async function claimWindowMessages(
	tx: BacklogDatabase,
	window: UsageWindowKey,
	responses: ResponseUsage[],
): Promise<ResponseUsage[]> {
	const claimed = new Set<string>();
	for (let i = 0; i < responses.length; i += CHUNK) {
		const rows = await tx
			.insert(windowUsageMessages)
			.values(
				responses
					.slice(i, i + CHUNK)
					.map((r) => ({ window, messageId: r.messageId })),
			)
			.onConflictDoNothing()
			.returning({ messageId: windowUsageMessages.messageId });
		for (const { messageId } of rows) claimed.add(messageId);
	}
	return responses.filter((r) => claimed.has(r.messageId));
}
