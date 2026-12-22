import type { SDKControlGetContextUsageResponse } from "@anthropic-ai/claude-agent-sdk";
import type { ContextItemGroup } from "../../../../../../shared/ContextBreakdown";
import { messageItemGroups } from "./contextItemGroups/messageItemGroups";
import { ungroupedItems } from "./contextItemGroups/ungroupedItems";

type Usage = SDKControlGetContextUsageResponse;

export function contextItemGroups(
	usage: Usage,
	id: Usage["categories"][number]["id"],
): ContextItemGroup[] {
	const groups: ContextItemGroup[] =
		id === "messages"
			? messageItemGroups(usage)
			: [{ items: (id && ungroupedItems[id]?.(usage)) ?? [] }];
	return groups
		.map((group) => ({
			...group,
			items: group.items
				.filter((item) => item.tokens > 0)
				.sort((a, b) => b.tokens - a.tokens),
		}))
		.filter((group) => group.items.length > 0);
}
