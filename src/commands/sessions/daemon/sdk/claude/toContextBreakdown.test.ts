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

	const groupsOf = (
		id: Usage["categories"][number]["id"],
		overrides: Partial<Usage>,
	) =>
		toContextBreakdown(
			usage({ categories: [category(id, "used", 100)], ...overrides }),
		).categories[0].groups;

	it("splits messages by type and by tool, largest first", () => {
		const groups = groupsOf("messages", {
			mcpTools: [{ name: "mcp__docs__read", serverName: "docs", tokens: 1 }],
			messageBreakdown: {
				toolCallTokens: 20,
				toolResultTokens: 50,
				attachmentTokens: 0,
				assistantMessageTokens: 30,
				userMessageTokens: 5,
				redirectedContextTokens: 0,
				unattributedTokens: 7,
				toolCallsByType: [
					{ name: "Read", callTokens: 5, resultTokens: 10 },
					{ name: "Bash", callTokens: 10, resultTokens: 30 },
					{ name: "mcp__docs__read", callTokens: 5, resultTokens: 15 },
				],
				attachmentsByType: [],
			},
		});

		expect(groups).toEqual([
			{
				title: "By type",
				items: [
					{ name: "Tool results", tokens: 50 },
					{ name: "Assistant messages", tokens: 30 },
					{ name: "Tool calls", tokens: 20 },
					{ name: "Unattributed", tokens: 7 },
					{ name: "Your messages", tokens: 5 },
				],
			},
			{
				title: "By tool, calls and results",
				items: [
					{ name: "Bash", tokens: 40 },
					{ name: "read", tokens: 20, source: "docs" },
					{ name: "Read", tokens: 15 },
				],
			},
		]);
	});

	it("excludes MCP tools that are not loaded", () => {
		const tool = (name: string, tokens: number, isLoaded: boolean) => ({
			name: `mcp__docs__${name}`,
			serverName: "docs",
			tokens,
			isLoaded,
		});
		expect(
			groupsOf("mcp_tools", {
				mcpTools: [
					tool("small", 10, true),
					tool("deferred", 999, false),
					tool("large", 20, true),
				],
			}),
		).toEqual([
			{
				items: [
					{ name: "large", tokens: 20, source: "docs" },
					{ name: "small", tokens: 10, source: "docs" },
				],
			},
		]);
	});

	it("names where skills, memory files and agents come from", () => {
		expect(
			groupsOf("skills", {
				skills: {
					totalSkills: 2,
					includedSkills: 2,
					tokens: 100,
					skillFrontmatter: [
						{ name: "next", source: "userSettings", tokens: 10 },
						{ name: "x:deck", source: "plugin", pluginName: "x", tokens: 90 },
					],
				},
			})?.[0].items,
		).toEqual([
			{ name: "x:deck", tokens: 90, source: "x" },
			{ name: "next", tokens: 10, source: "user" },
		]);
		expect(
			groupsOf("memory_files", {
				memoryFiles: [
					{ path: "/repo/CLAUDE.md", type: "Project", tokens: 100 },
				],
			})?.[0].items,
		).toEqual([
			{
				name: "CLAUDE.md",
				tokens: 100,
				source: "project",
				path: "/repo/CLAUDE.md",
			},
		]);
		expect(
			groupsOf("custom_agents", {
				agents: [
					{ agentType: "reviewer", source: "projectSettings", tokens: 100 },
				],
			})?.[0].items,
		).toEqual([{ name: "reviewer", tokens: 100, source: "project" }]);
	});

	it("lists MCP server instructions by server", () => {
		expect(
			groupsOf("mcp_instructions", {
				mcpInstructions: [
					{ serverName: "a", tokens: 40 },
					{ serverName: "b", tokens: 60 },
				],
			}),
		).toEqual([
			{
				items: [
					{ name: "b", tokens: 60 },
					{ name: "a", tokens: 40 },
				],
			},
		]);
	});

	it.each([
		"messages",
		"skills",
		"mcp_tools",
		"mcp_instructions",
		"memory_files",
		"custom_agents",
		"system_tools",
		"system_prompt",
		undefined,
	] as const)("gives %s no groups when the SDK omits its detail", (id) => {
		expect(groupsOf(id, {})).toBeUndefined();
	});
});
