import type { SDKControlGetContextUsageResponse } from "@anthropic-ai/claude-agent-sdk";
import type { ContextItem } from "../../../../../../../shared/ContextBreakdown";
import { contextSourceLabel } from "./contextSourceLabel";
import { mcpToolItem } from "./mcpToolItem";

type Usage = SDKControlGetContextUsageResponse;
type CategoryId = NonNullable<Usage["categories"][number]["id"]>;

export const ungroupedItems: Partial<
	Record<CategoryId, (usage: Usage) => ContextItem[] | undefined>
> = {
	skills: ({ skills }) =>
		skills?.skillFrontmatter.map((s) => ({
			name: s.name,
			tokens: s.tokens,
			source: s.pluginName ?? contextSourceLabel(s.source),
			path: s.path,
		})),
	mcp_tools: ({ mcpTools }) =>
		mcpTools
			?.filter((t) => t.isLoaded !== false)
			.map((t) => mcpToolItem(t.name, t.tokens, t.serverName)),
	mcp_instructions: ({ mcpInstructions }) =>
		mcpInstructions?.map((s) => ({ name: s.serverName, tokens: s.tokens })),
	memory_files: ({ memoryFiles }) =>
		memoryFiles?.map((f) => ({
			name: f.path.split(/[\\/]/).pop() || f.path,
			tokens: f.tokens,
			source: f.type.toLowerCase(),
			path: f.path,
		})),
	custom_agents: ({ agents }) =>
		agents?.map((a) => ({
			name: a.agentType,
			tokens: a.tokens,
			source: contextSourceLabel(a.source),
			path: a.path,
		})),
};
