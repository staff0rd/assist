import type { NativeToolCall, ToolOperation } from "./types";

const SLACK_POST_TOOLS = new Set(
	[
		"slack_send_message",
		"slack_send_message_draft",
		"slack_schedule_message",
	].map((name) => `mcp__claude_ai_Slack__${name}`),
);
const UNFURL_FIELDS = ["unfurl_app_links", "unfurl_media"];

export function claudeSlackPostOperation({
	toolName,
	toolInput,
}: NativeToolCall): ToolOperation | undefined {
	if (!SLACK_POST_TOOLS.has(toolName)) return undefined;
	return {
		kind: "slackPost",
		tool: toolName,
		unfurlFlags: UNFURL_FIELDS.filter((field) => toolInput[field] === true),
	};
}
