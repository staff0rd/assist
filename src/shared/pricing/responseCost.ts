import type { PricedResponse } from "./PricedResponse";
import { responsePromptTokens } from "./responsePromptTokens";
import { responseRates } from "./responseRates";

/** Estimated USD at API list prices, or null when it cannot be priced in full. */
export function responseCost(response: PricedResponse): number | null {
	// why: Claude Code writes its own "<synthetic>" responses, which use no tokens.
	if (!response.outputTokens && !responsePromptTokens(response)) return 0;
	const priced = responseRates(response);
	if (!priced) return null;
	const { rates, multiplier } = priced;
	const written = response.cacheCreationTokens ?? 0;
	const written1h = written ? response.cacheCreation1hTokens : 0;
	if (written1h === undefined) return null;
	const perMillion =
		response.inputTokens * rates.input +
		(written - written1h) * rates.cacheWrite5m +
		written1h * rates.cacheWrite1h +
		(response.cacheReadTokens ?? 0) * rates.cacheRead +
		response.outputTokens * rates.output;
	return (perMillion * multiplier) / 1_000_000;
}
