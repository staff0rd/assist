import type { PricedResponse } from "./PricedResponse";

export function responsePromptTokens(response: PricedResponse): number {
	return (
		response.inputTokens +
		(response.cacheCreationTokens ?? 0) +
		(response.cacheReadTokens ?? 0)
	);
}
