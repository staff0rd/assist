import type { NativeToolCall, ToolOperation } from "./types";

const native = (name: string) => `mcp__claude_ai_Slack__${name}`;
const DRAFT_TOOL = native("slack_send_message_draft");
const SLACK_POST_TOOLS = new Set([
	native("slack_send_message"),
	DRAFT_TOOL,
	native("slack_schedule_message"),
]);
const UNFURL_FIELDS = ["unfurl_app_links", "unfurl_media"];

export function claudeSlackPostOperation({
	toolName,
	toolInput,
}: NativeToolCall): ToolOperation | undefined {
	if (!SLACK_POST_TOOLS.has(toolName)) return undefined;
	return {
		kind: "slackPost",
		tool: toolName,
		text: typeof toolInput.message === "string" ? toolInput.message : "",
		draft: toolName === DRAFT_TOOL,
		unfurlFlags: UNFURL_FIELDS.filter((field) => toolInput[field] === true),
	};
}
