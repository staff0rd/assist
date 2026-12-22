import type { SDKControlGetContextUsageResponse } from "@anthropic-ai/claude-agent-sdk";
import { describe, expect, it } from "vitest";
import { toContextBreakdown } from "./toContextBreakdown";

type Usage = SDKControlGetContextUsageResponse;

const category = (
	id: Usage["categories"][number]["id"],
	kind: Usage["categories"][number]["kind"],
	tokens: number,
) => ({ id, name: `${id} name`, kind, tokens, color: "x" });

const usage = (overrides: Partial<Usage> = {}) =>
	({
		categories: [
			category("system_prompt", "used", 300),
			category("custom_agents", "used", 0),
			category("messages", "used", 900),
			category("mcp_tools_deferred", "deferred", 40),
			category("system_tools_deferred", "deferred", 2),
			category("autocompact_buffer", "buffer", 5000),
			category("free_space", "free", 9000),
		],
		totalTokens: 1200,
		maxTokens: 180_000,
		rawMaxTokens: 200_000,
		percentage: 1,
		model: "claude-opus-5-6",
		isAutoCompactEnabled: true,
		autoCompactThreshold: 167_000,
		...overrides,
	}) as Usage;

describe("toContextBreakdown", () => {
	it("lists only occupied in-window categories, largest first", () => {
		expect(toContextBreakdown(usage())).toEqual({
			totalTokens: 1200,
			windowTokens: 200_000,
			percentage: 1,
			model: "claude-opus-5-6",
			compactsAt: 167_000,
			categories: [
				{ id: "messages", name: "messages name", tokens: 900 },
				{ id: "system_prompt", name: "system_prompt name", tokens: 300 },
			],
			deferredTokens: 42,
		});
	});

	it("omits the compact threshold when auto-compact is off", () => {
		expect(
			toContextBreakdown(usage({ isAutoCompactEnabled: false })),
		).not.toHaveProperty("compactsAt");
	});
});
