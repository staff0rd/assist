import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";

const mockReadStdin = vi.fn<() => Promise<string>>();
const awaitPreviewApproval = vi.fn();

vi.mock("../../lib/readStdin", () => ({ readStdin: () => mockReadStdin() }));
vi.mock("../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);
vi.mock("./logDeniedToolCall", () => ({ logDeniedToolCall: vi.fn() }));
vi.mock("../sessions/shared/awaitPreviewApproval", () => ({
	awaitPreviewApproval: (...args: unknown[]) => awaitPreviewApproval(...args),
}));

import { cliHook } from "../cliHook";
import { clearSlackSession } from "../slack/clearSlackSession";
import { postSlackMessage } from "../slack/postSlackMessage";

const TEXT = "Fixed in **v2**.\n\nSee [the PR](https://x/1).";
const APPROVED = { decision: "approve" };
const log = vi.spyOn(console, "log").mockImplementation(() => {});

const rejects = () => {
	throw new Error("process.exit");
};

async function send(
	message: unknown,
	extra: Record<string, unknown> = {},
	tool = "slack_send_message",
) {
	mockReadStdin.mockResolvedValue(
		JSON.stringify({
			hook_event_name: "PreToolUse",
			tool_name: `mcp__claude_ai_Slack__${tool}`,
			tool_input: { channel_id: "C1", message, ...extra },
		}),
	);
	log.mockClear();
	await cliHook();
	const output = log.mock.calls[0]?.[0];
	return output
		? (JSON.parse(output).hookSpecificOutput as {
				permissionDecision: string;
				permissionDecisionReason: string;
			})
		: undefined;
}

const decision = async (...args: Parameters<typeof send>) =>
	(await send(...args))?.permissionDecision;

let dir: string;

function parts(...contents: string[]): string[] {
	return contents.map((text, index) => {
		const path = join(dir, `${index}.md`);
		writeFileSync(path, text);
		return path;
	});
}

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), "cli-hook-slack-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	vi.stubEnv("ASSIST_SESSION", "1");
	vi.stubEnv("ASSIST_SESSION_ID", "s1");
	awaitPreviewApproval.mockReset().mockResolvedValue(APPROVED);
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(dir, { recursive: true, force: true });
});

describe("cli-hook Slack sends in a web session", () => {
	it("denies a direct send, then allows the same text once after approval", async () => {
		const denied = await send(TEXT, { thread_ts: "1798000135.499089" });
		expect(denied?.permissionDecision).toBe("deny");
		expect(denied?.permissionDecisionReason).toContain("assist slack post");

		await postSlackMessage("#eng", { body: TEXT });

		expect(await send(TEXT)).toBeUndefined();
		expect(await decision(TEXT)).toBe("deny");
	});

	it("applies to scheduled messages", async () => {
		const schedule = () => decision(TEXT, {}, "slack_schedule_message");
		expect(await schedule()).toBe("deny");
		await postSlackMessage("#eng", { body: TEXT });
		expect(await schedule()).toBeUndefined();
	});

	it("ignores line endings and surrounding whitespace, but not other changes", async () => {
		await postSlackMessage("#eng", { body: TEXT });
		expect(await decision(TEXT.replace("v2", "v3"))).toBe("deny");
		expect(
			await decision(`\n${TEXT.replaceAll("\n", "\r\n")}\r\n`),
		).toBeUndefined();
	});

	it("denies a send with no message text", async () => {
		expect(await decision(undefined)).toBe("deny");
	});

	it("does not carry an approval to another session", async () => {
		await postSlackMessage("#eng", { body: TEXT });
		vi.stubEnv("ASSIST_SESSION_ID", "s2");
		expect(await decision(TEXT)).toBe("deny");
	});

	it("drops approvals left under a reused session id", async () => {
		await postSlackMessage("#eng", { body: TEXT });
		clearSlackSession("s1");
		expect(await decision(TEXT)).toBe("deny");
	});

	it("allows nothing after a rejected or superseded preview", async () => {
		awaitPreviewApproval.mockImplementation(rejects);
		await expect(postSlackMessage("#eng", { body: TEXT })).rejects.toThrow();
		expect(await decision(TEXT)).toBe("deny");
	});

	it("denies link previews without using up the approval", async () => {
		await postSlackMessage("#eng", { body: TEXT });
		expect(await decision(TEXT, { unfurl_app_links: true })).toBe("deny");
		expect(await decision(TEXT)).toBeUndefined();
	});

	it("leaves drafts to the normal permission flow", async () => {
		expect(
			await decision(TEXT, {}, "slack_send_message_draft"),
		).toBeUndefined();
	});

	it("allows no part until the whole batch is approved, then each part once", async () => {
		awaitPreviewApproval
			.mockResolvedValueOnce(APPROVED)
			.mockImplementationOnce(rejects);
		await expect(
			postSlackMessage("#eng", { parts: parts("one", "same", "same") }),
		).rejects.toThrow();
		expect(await decision("one")).toBe("deny");

		await postSlackMessage("#eng", { parts: parts("one", "same", "same") });

		expect(await decision("one")).toBeUndefined();
		const reply = { thread_ts: "1.2" };
		expect(await decision("same", reply)).toBeUndefined();
		expect(await decision("same", reply)).toBeUndefined();
		expect(await decision("same", reply)).toBe("deny");
	});

	it("previews a part again when another session approved it", async () => {
		awaitPreviewApproval
			.mockResolvedValueOnce(APPROVED)
			.mockImplementationOnce(rejects);
		await expect(
			postSlackMessage("#eng", { parts: parts("one", "two") }),
		).rejects.toThrow();
		awaitPreviewApproval.mockClear();

		vi.stubEnv("ASSIST_SESSION_ID", "s2");
		await postSlackMessage("#eng", { parts: parts("one", "two") });

		expect(awaitPreviewApproval).toHaveBeenCalledTimes(2);
	});
});

describe("cli-hook Slack sends outside a web session", () => {
	it("asks, even when only a backlog run's session id is set", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		expect(await decision(TEXT)).toBe("ask");
	});

	it("still denies link previews", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		expect(await decision(TEXT, { unfurl_media: true })).toBe("deny");
	});
});
