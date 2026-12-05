import type { SDKResultMessage } from "@anthropic-ai/claude-agent-sdk";
import type { TurnCacheUsage } from "../DrivenTurnEvent";

type CacheTotals = { read: number; creation: number };

function modelUsageTotals(result: SDKResultMessage): CacheTotals | undefined {
	const models = Object.values(result.modelUsage ?? {});
	if (models.length === 0) return undefined;
	return models.reduce(
		(sum, usage) => ({
			read: sum.read + usage.cacheReadInputTokens,
			creation: sum.creation + usage.cacheCreationInputTokens,
		}),
		{ read: 0, creation: 0 },
	);
}

/* why: result.usage covers only the main loop, so a /compact turn's summary
 * call shows up only in the cumulative modelUsage; the turn's share is the
 * delta from the previous result. The first result of a query has no baseline
 * (a resume carries the transcript's earlier totals), so it falls back to
 * result.usage. */
export function createTurnCacheUsage() {
	let previous: CacheTotals | undefined;
	return (result: SDKResultMessage): TurnCacheUsage => {
		const totals = modelUsageTotals(result);
		const baseline = previous;
		previous = totals;
		const turn =
			totals && baseline
				? {
						read: totals.read - baseline.read,
						creation: totals.creation - baseline.creation,
					}
				: {
						read: result.usage?.cache_read_input_tokens ?? 0,
						creation: result.usage?.cache_creation_input_tokens ?? 0,
					};
		return {
			conversationId: result.session_id,
			cacheReadTokens: Math.max(0, turn.read),
			cacheCreationTokens: Math.max(0, turn.creation),
		};
	};
}
