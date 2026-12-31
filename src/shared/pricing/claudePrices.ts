import type { ModelPrice, TokenRates } from "./ModelPrice";

function claudeRates(
	input: number,
	cacheRead: number,
	output: number,
): TokenRates {
	return {
		input,
		cacheWrite5m: input * 1.25,
		cacheWrite1h: input * 2,
		cacheRead,
		output,
	};
}

const fable52 = { rates: claudeRates(8, 0.2, 40), fastMultiplier: 2 };
const fable51 = { rates: claudeRates(10, 0.25, 50) };
const fable5 = { rates: claudeRates(10, 1, 50) };
const opus55 = { rates: claudeRates(4, 0.2, 20), fastMultiplier: 2 };
const opus45 = { rates: claudeRates(5, 0.5, 25) };
const opus4 = { rates: claudeRates(15, 1.5, 75) };
const sonnet55 = { rates: claudeRates(2, 0.1, 10) };
const sonnet4 = { rates: claudeRates(3, 0.3, 15) };

/** https://platform.claude.com/docs/en/about-claude/pricing, read 2026-12-31. */
export const claudePrices: Record<string, ModelPrice> = {
	"claude-fable-5-2": fable52,
	"claude-mythos-5-2": fable52,
	"claude-fable-5-1": fable51,
	"claude-mythos-5-1": fable51,
	"claude-fable-5": fable5,
	"claude-mythos-5": fable5,
	"claude-opus-5-6": opus55,
	"claude-opus-5-5": opus55,
	"claude-opus-5": { ...opus45, fastMultiplier: 2 },
	"claude-opus-4-8": opus45,
	"claude-opus-4-7": opus45,
	"claude-opus-4-6": opus45,
	"claude-opus-4-5": opus45,
	"claude-opus-4-1": opus4,
	"claude-opus-4": opus4,
	"claude-sonnet-5-6": sonnet55,
	"claude-sonnet-5-5": sonnet55,
	"claude-sonnet-5": { rates: claudeRates(2, 0.2, 10) },
	"claude-sonnet-4-6": sonnet4,
	"claude-sonnet-4-5": sonnet4,
	"claude-sonnet-4": sonnet4,
	"claude-haiku-5-5": {
		rates: claudeRates(0.1, 0.01, 0.5),
		longPrompt: { overTokens: 100_000, rates: claudeRates(0.5, 0.05, 2.5) },
	},
	"claude-haiku-4-5": { rates: claudeRates(1, 0.1, 5) },
};
