import type { SDKControlGetContextUsageResponse } from "@anthropic-ai/claude-agent-sdk";
import type { ContextItemGroup } from "../../../../../../../shared/ContextBreakdown";
import { mcpToolItem } from "./mcpToolItem";

export function messageItemGroups({
	messageBreakdown: messages,
	mcpTools,
}: SDKControlGetContextUsageResponse): ContextItemGroup[] {
	if (!messages) return [];
	const servers = new Map(mcpTools?.map((t) => [t.name, t.serverName]));
	return [
		{
			title: "By type",
			items: [
				{ name: "Tool results", tokens: messages.toolResultTokens },
				{ name: "Tool calls", tokens: messages.toolCallTokens },
				{ name: "Attachments", tokens: messages.attachmentTokens },
				{ name: "Assistant messages", tokens: messages.assistantMessageTokens },
				{ name: "Your messages", tokens: messages.userMessageTokens },
				{
					name: "Redirected context",
					tokens: messages.redirectedContextTokens,
				},
				{ name: "Unattributed", tokens: messages.unattributedTokens },
			],
		},
		{
			title: "By tool, calls and results",
			items: messages.toolCallsByType.map((t) =>
				mcpToolItem(t.name, t.callTokens + t.resultTokens, servers.get(t.name)),
			),
		},
	];
}
