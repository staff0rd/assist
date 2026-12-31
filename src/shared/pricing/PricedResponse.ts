export type PricedResponse = {
	inputTokens: number;
	outputTokens: number;
	cacheCreationTokens?: number;
	/** The part of cacheCreationTokens written with a 1-hour lifetime. */
	cacheCreation1hTokens?: number;
	cacheReadTokens?: number;
	model?: string;
	fast?: boolean;
};
