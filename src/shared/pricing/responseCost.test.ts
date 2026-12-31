import { describe, expect, it } from "vitest";
import type { PricedResponse } from "./PricedResponse";
import { responseCost } from "./responseCost";

const response = (
	model: string | undefined,
	tokens: Partial<PricedResponse>,
): PricedResponse => ({ inputTokens: 0, outputTokens: 0, model, ...tokens });

const cost = (model: string, tokens: Partial<PricedResponse>) =>
	responseCost(response(model, tokens)) ?? Number.NaN;

const perMillion = (model: string, extra: Partial<PricedResponse> = {}) =>
	[
		{ inputTokens: 1000 },
		{ cacheCreationTokens: 1000, cacheCreation1hTokens: 0 },
		{ cacheCreationTokens: 1000, cacheCreation1hTokens: 1000 },
		{ cacheReadTokens: 1000 },
		{ outputTokens: 1000 },
	].map((kind) =>
		Number((cost(model, { ...extra, ...kind }) * 1000).toFixed(6)),
	);

describe("responseCost", () => {
	it.each([
		["claude-fable-5-2", [8, 10, 16, 0.2, 40]],
		["claude-fable-5-1", [10, 12.5, 20, 0.25, 50]],
		["claude-opus-5-6", [4, 5, 8, 0.2, 20]],
		["claude-opus-5-5", [4, 5, 8, 0.2, 20]],
		["claude-opus-5", [5, 6.25, 10, 0.5, 25]],
		["claude-sonnet-5-6", [2, 2.5, 4, 0.1, 10]],
		["claude-sonnet-5", [2, 2.5, 4, 0.2, 10]],
		["claude-haiku-5-5", [0.1, 0.125, 0.2, 0.01, 0.5]],
		["claude-haiku-4-5", [1, 1.25, 2, 0.1, 5]],
	])("prices each token kind of %s as published", (model, rates) => {
		expect(perMillion(model)).toEqual(rates);
	});

	it.each([
		["gpt-6.1-sol", [2, 0.1, 10]],
		["gpt-6-astra", [10, 1, 50]],
		["gpt-5.6-sol", [5, 0.5, 30]],
		["gpt-5.3-codex", [1.75, 0.175, 14]],
	])("prices input, cached input and output of %s", (model, rates) => {
		const [input, , , cached, output] = perMillion(model);

		expect([input, cached, output]).toEqual(rates);
	});

	it("adds up every token kind, splitting cache writes by lifetime", () => {
		expect(
			cost("claude-opus-5-6", {
				inputTokens: 1000,
				cacheCreationTokens: 30_000,
				cacheCreation1hTokens: 10_000,
				cacheReadTokens: 200_000,
				outputTokens: 2000,
			}),
		).toBeCloseTo(0.004 + 0.1 + 0.08 + 0.04 + 0.04, 10);
	});

	it("doubles every rate in fast mode", () => {
		expect(perMillion("claude-opus-5-6", { fast: true })).toEqual([
			8, 10, 16, 0.4, 40,
		]);
	});

	describe("long prompts", () => {
		it("counts cached tokens towards the Haiku 5.5 threshold", () => {
			const prompt = {
				inputTokens: 10_000,
				cacheCreationTokens: 20_000,
				cacheCreation1hTokens: 0,
				outputTokens: 1000,
			};

			expect(
				cost("claude-haiku-5-5", { ...prompt, cacheReadTokens: 70_000 }),
			).toBeCloseTo(0.001 + 0.0025 + 0.0007 + 0.0005, 10);
			expect(
				cost("claude-haiku-5-5", { ...prompt, cacheReadTokens: 80_000 }),
			).toBeCloseTo(0.005 + 0.0125 + 0.004 + 0.0025, 10);
		});

		it("charges a whole gpt-6.1-sol request the long rates above 272K", () => {
			const prompt = { cacheReadTokens: 200_000, outputTokens: 1000 };

			expect(
				cost("gpt-6.1-sol", { ...prompt, inputTokens: 72_000 }),
			).toBeCloseTo(0.144 + 0.02 + 0.01, 10);
			expect(
				cost("gpt-6.1-sol", { ...prompt, inputTokens: 100_000 }),
			).toBeCloseTo(0.4 + 0.04 + 0.015, 10);
		});

		it("keeps one rate for models without a long-prompt price", () => {
			expect(cost("claude-opus-5-6", { cacheReadTokens: 900_000 })).toBeCloseTo(
				0.18,
				10,
			);
		});
	});

	it.each([
		"azure/gpt-6.1-sol",
		"gpt-6.1-sol-2026-10-01",
		"claude-sonnet-5-6[1m]",
		"claude-sonnet-5-6-20261101",
	])("finds the price of %s", (model) => {
		expect(cost(model, { inputTokens: 1000 })).toBeCloseTo(0.002, 10);
	});

	it("is null for an unknown model or a missing model name", () => {
		expect(responseCost(response("gpt-99", { inputTokens: 1 }))).toBeNull();
		expect(responseCost(response(undefined, { inputTokens: 1 }))).toBeNull();
	});

	it("is null in fast mode when the model has no fast price", () => {
		expect(
			responseCost(
				response("claude-sonnet-5-6", { inputTokens: 1, fast: true }),
			),
		).toBeNull();
	});

	it("is null when the cache write lifetime is unknown", () => {
		expect(
			responseCost(response("claude-opus-5-6", { cacheCreationTokens: 1 })),
		).toBeNull();
	});

	it("is zero for a response that used no tokens, whatever its model", () => {
		expect(responseCost(response("<synthetic>", {}))).toBe(0);
	});
});
