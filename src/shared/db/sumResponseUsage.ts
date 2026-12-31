export type ResponseTokens = {
	inputTokens: number;
	outputTokens: number;
	cacheCreationTokens?: number;
	cacheReadTokens?: number;
};

export type ResponseUsageTotals = {
	tokensUp: number;
	tokensDown: number;
	cacheWriteTokens: number | null;
	cacheReadTokens: number | null;
};

function sumOrNull(values: (number | undefined)[]): number | null {
	let total = 0;
	for (const value of values) {
		if (value === undefined) return null;
		total += value;
	}
	return total;
}

export function sumResponseUsage(
	responses: ResponseTokens[],
): ResponseUsageTotals {
	return {
		tokensUp: responses.reduce((sum, r) => sum + r.outputTokens, 0),
		tokensDown: responses.reduce((sum, r) => sum + r.inputTokens, 0),
		cacheWriteTokens: sumOrNull(responses.map((r) => r.cacheCreationTokens)),
		cacheReadTokens: sumOrNull(responses.map((r) => r.cacheReadTokens)),
	};
}
