import type { ModelPrice, TokenRates } from "./ModelPrice";

// why: the rollout parser reads no cache write figure, so writes are priced as input.
function openaiRates(
	input: number,
	cacheRead: number,
	output: number,
): TokenRates {
	return {
		input,
		cacheWrite5m: input,
		cacheWrite1h: input,
		cacheRead,
		output,
	};
}

function flat(input: number, cacheRead: number, output: number): ModelPrice {
	return { rates: openaiRates(input, cacheRead, output) };
}

function tiered(input: number, cacheRead: number, output: number): ModelPrice {
	return {
		rates: openaiRates(input, cacheRead, output),
		longPrompt: {
			overTokens: 272_000,
			rates: openaiRates(input * 2, cacheRead * 2, output * 1.5),
		},
	};
}

/** https://developers.openai.com/api/docs/pricing (Standard), read 2026-12-31. */
export const openaiPrices: Record<string, ModelPrice> = {
	"gpt-6.3-astra": tiered(8, 0.4, 40),
	"gpt-6.2-astra": tiered(8, 0.4, 40),
	"gpt-6.2-sol": tiered(2, 0.1, 10),
	"gpt-6.1-sol": tiered(2, 0.1, 10),
	"gpt-6.1-terra": tiered(1, 0.05, 5),
	"gpt-6-astra": tiered(10, 1, 50),
	"gpt-6-sol": tiered(2, 0.2, 10),
	"gpt-6-luna": tiered(0.1, 0.01, 0.5),
	"gpt-5.6-sol": tiered(5, 0.5, 30),
	"gpt-5.6-terra": tiered(2, 0.2, 12),
	"gpt-5.6-luna": tiered(0.2, 0.02, 1.2),
	"gpt-5.5": tiered(5, 0.5, 30),
	"gpt-5.4": tiered(2.5, 0.25, 15),
	"gpt-5.4-mini": flat(0.75, 0.075, 4.5),
	"gpt-5.4-nano": flat(0.2, 0.02, 1.25),
	"gpt-5.3-codex": flat(1.75, 0.175, 14),
	"gpt-5.2": flat(1.75, 0.175, 14),
	"gpt-5.1": flat(1.25, 0.125, 10),
};
