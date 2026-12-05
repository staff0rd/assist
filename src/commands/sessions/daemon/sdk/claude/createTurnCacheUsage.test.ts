import type { SDKResultMessage } from "@anthropic-ai/claude-agent-sdk";
import { describe, expect, it } from "vitest";
import { createTurnCacheUsage } from "./createTurnCacheUsage";

function result(
	usage: { read: number; creation: number },
	models: Record<string, { read: number; creation: number }>,
) {
	return {
		type: "result",
		session_id: "conv-1",
		usage: {
			cache_read_input_tokens: usage.read,
			cache_creation_input_tokens: usage.creation,
		},
		modelUsage: Object.fromEntries(
			Object.entries(models).map(([model, m]) => [
				model,
				{ cacheReadInputTokens: m.read, cacheCreationInputTokens: m.creation },
			]),
		),
	} as unknown as SDKResultMessage;
}

describe("createTurnCacheUsage", () => {
	it("falls back to the main-loop usage on the query's first result", () => {
		const usage = createTurnCacheUsage();
		expect(
			usage(
				result({ read: 5, creation: 2 }, { a: { read: 900, creation: 90 } }),
			),
		).toEqual({
			conversationId: "conv-1",
			cacheReadTokens: 5,
			cacheCreationTokens: 2,
		});
	});

	it("takes later turns from the cumulative modelUsage delta across models", () => {
		const usage = createTurnCacheUsage();
		usage(result({ read: 0, creation: 0 }, { a: { read: 100, creation: 10 } }));
		expect(
			usage(
				result(
					{ read: 0, creation: 0 },
					{ a: { read: 250, creation: 15 }, b: { read: 0, creation: 40 } },
				),
			),
		).toEqual({
			conversationId: "conv-1",
			cacheReadTokens: 150,
			cacheCreationTokens: 45,
		});
	});
});
