import type { SDKControlGetContextUsageResponse } from "@anthropic-ai/claude-agent-sdk";
import type { ContextBreakdown } from "../../../../../shared/ContextBreakdown";

export function toContextBreakdown(
	usage: SDKControlGetContextUsageResponse,
): ContextBreakdown {
	const ofKind = (kind: string) =>
		usage.categories.filter((c) => c.kind === kind && c.tokens > 0);
	return {
		totalTokens: usage.totalTokens,
		windowTokens: usage.rawMaxTokens,
		percentage: usage.percentage,
		model: usage.model,
		...(usage.isAutoCompactEnabled &&
			usage.autoCompactThreshold !== undefined && {
				compactsAt: usage.autoCompactThreshold,
			}),
		categories: ofKind("used")
			.map(({ id, name, tokens }) => ({ id, name, tokens }))
			.sort((a, b) => b.tokens - a.tokens),
		deferredTokens: ofKind("deferred").reduce((sum, c) => sum + c.tokens, 0),
	};
}
