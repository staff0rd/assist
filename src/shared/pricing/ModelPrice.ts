/** USD per million tokens. */
export type TokenRates = {
	input: number;
	cacheWrite5m: number;
	cacheWrite1h: number;
	cacheRead: number;
	output: number;
};

export type ModelPrice = {
	rates: TokenRates;
	longPrompt?: { overTokens: number; rates: TokenRates };
	fastMultiplier?: number;
};
