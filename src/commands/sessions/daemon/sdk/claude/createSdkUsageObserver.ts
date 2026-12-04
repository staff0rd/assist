import type { SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import { createSdkContextRefresh } from "./createSdkContextRefresh";
import { createSdkUsageReporter } from "./createSdkUsageReporter";
import type { SdkContextReader } from "./sdkContextReader";
import { sdkContextTokens, sdkContextUsedPct } from "./sdkContextUsedPct";
import { recordSdkRateLimits } from "./recordSdkRateLimits";

export function createSdkUsageObserver(
	label: string,
	readContext?: SdkContextReader,
) {
	let contextTokens = 0;
	const context = createSdkContextRefresh(label, readContext);
	const report = createSdkUsageReporter(label);
	let model: string | undefined;
	/* why: returns the context tokens as each turn's result lands, so the
	 * caller can judge idle compaction against the turn that just ended. */
	return (message: SDKMessage): number | undefined => {
		if (message.type === "rate_limit_event")
			recordSdkRateLimits(label, message.rate_limit_info);
		else if (
			message.type === "assistant" &&
			message.parent_tool_use_id === null
		) {
			contextTokens = sdkContextTokens(message.message.usage) || contextTokens;
			model = message.message.model ?? model;
			context.refresh(message.session_id);
		} else if (
			message.type === "system" &&
			message.subtype === "compact_boundary"
		) {
			contextTokens = message.compact_metadata.post_tokens ?? 0;
		} else if (message.type === "result") {
			report(
				message.session_id,
				context.latest() ?? sdkContextUsedPct(contextTokens, model, message),
			);
			return contextTokens;
		}
		return undefined;
	};
}
