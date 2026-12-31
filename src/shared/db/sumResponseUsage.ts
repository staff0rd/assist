import type { PricedResponse } from "../pricing/PricedResponse";
import { responseCost } from "../pricing/responseCost";

export type ResponseUsageTotals = {
	tokensUp: number;
	tokensDown: number;
	cacheWriteTokens: number | null;
	cacheReadTokens: number | null;
	costUsd: number | null;
};

function sumOrNull(values: (number | null | undefined)[]): number | null {
	let total = 0;
	for (const value of values) {
		if (value === undefined || value === null) return null;
		total += value;
	}
	return total;
}

export function sumResponseUsage(
	responses: PricedResponse[],
): ResponseUsageTotals {
	return {
		tokensUp: responses.reduce((sum, r) => sum + r.outputTokens, 0),
		tokensDown: responses.reduce((sum, r) => sum + r.inputTokens, 0),
		cacheWriteTokens: sumOrNull(responses.map((r) => r.cacheCreationTokens)),
		cacheReadTokens: sumOrNull(responses.map((r) => r.cacheReadTokens)),
		costUsd: sumOrNull(responses.map(responseCost)),
	};
}
