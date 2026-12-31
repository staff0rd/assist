import { claudePrices } from "./claudePrices";
import type { ModelPrice, TokenRates } from "./ModelPrice";
import { openaiPrices } from "./openaiPrices";
import type { PricedResponse } from "./PricedResponse";
import { responsePromptTokens } from "./responsePromptTokens";

const prices = new Map<string, ModelPrice>([
	...Object.entries(claudePrices),
	...Object.entries(openaiPrices),
]);

/** Drops a provider prefix (azure/), context suffix ([1m]) and snapshot date. */
function priceKey(model: string): string {
	return model
		.replace(/^.*\//, "")
		.replace(/\[1m\]$/, "")
		.replace(/-(\d{8}|\d{4}-\d{2}-\d{2})$/, "");
}

export function responseRates(
	response: PricedResponse,
): { rates: TokenRates; multiplier: number } | undefined {
	const price = prices.get(priceKey(response.model ?? ""));
	if (!price) return undefined;
	const multiplier = response.fast ? price.fastMultiplier : 1;
	if (multiplier === undefined) return undefined;
	const { longPrompt } = price;
	const long =
		longPrompt && responsePromptTokens(response) > longPrompt.overTokens;
	return { rates: long ? longPrompt.rates : price.rates, multiplier };
}
