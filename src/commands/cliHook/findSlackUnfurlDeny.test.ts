import { describe, expect, it } from "vitest";
import { claudeToolOperations } from "../../shared/harnessAdapters/claudeToolOperations";
import { findSlackUnfurlDeny } from "./findSlackUnfurlDeny";

const SEND = "mcp__claude_ai_Slack__slack_send_message";
const message = {
	channel_id: "C1",
	message: "PR: [t](https://github.com/o/r/pull/1)",
};

function parse(toolName: string, toolInput: Record<string, unknown>) {
	return claudeToolOperations({ toolName, toolInput });
}

describe("claudeToolOperations Slack posts", () => {
	it.each([
		[SEND, false],
		["mcp__claude_ai_Slack__slack_send_message_draft", true],
		["mcp__claude_ai_Slack__slack_schedule_message", false],
	])("collects the text and unfurl flags set true on %s", (toolName, draft) => {
		expect(
			parse(toolName, {
				...message,
				unfurl_app_links: true,
				unfurl_media: false,
			}),
		).toEqual([
			{
				kind: "slackPost",
				tool: toolName,
				text: message.message,
				channelId: "C1",
				threadTs: undefined,
				alsoToChannel: false,
				draft,
				unfurlFlags: ["unfurl_app_links"],
			},
		]);
	});

	it("collects no flags when they are absent", () => {
		expect(parse(SEND, message)).toEqual([
			expect.objectContaining({ kind: "slackPost", unfurlFlags: [] }),
		]);
	});

	it("ignores other Slack tools", () => {
		expect(
			parse("mcp__claude_ai_Slack__slack_read_channel", {
				unfurl_media: true,
			}),
		).toEqual([]);
	});
});

describe("findSlackUnfurlDeny", () => {
	it("denies unfurl_app_links and tells the agent to resend without it", () => {
		const decision = findSlackUnfurlDeny(["unfurl_app_links"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"Resend the same message without unfurl_app_links",
		);
	});

	it("names both flags when both are set", () => {
		const decision = findSlackUnfurlDeny(["unfurl_app_links", "unfurl_media"]);
		expect(decision?.permissionDecisionReason).toContain(
			"without unfurl_app_links and unfurl_media",
		);
	});

	it("allows when no unfurl flag is true", () => {
		expect(findSlackUnfurlDeny([])).toBeUndefined();
	});
});
