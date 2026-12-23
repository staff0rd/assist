import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";
import { makeAssistConfig } from "../../test/mothers/makeAssistConfig";

const mockReadStdin = vi.fn<() => Promise<string>>();
const awaitPreviewApproval = vi.fn();
const gh = vi.fn();
const requestPromptSession = vi.fn();

vi.mock("node:child_process", async (original) => ({
	...(await original<object>()),
	execFileSync: (...args: unknown[]) => gh(...args),
}));
vi.mock("../../lib/readStdin", () => ({ readStdin: () => mockReadStdin() }));
vi.mock("../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);
vi.mock("../cliHook/logDeniedToolCall", () => ({ logDeniedToolCall: vi.fn() }));
vi.mock("../sessions/shared/awaitPreviewApproval", () => ({
	awaitPreviewApproval: (...args: unknown[]) => awaitPreviewApproval(...args),
}));
vi.mock("../sessions/shared/requestPromptSession", () => ({
	requestPromptSession: (...args: unknown[]) => requestPromptSession(...args),
}));
vi.mock("../launchPrSkill", () => ({ launchPrSkill: vi.fn() }));

import { cliHook } from "../cliHook";
import { announcePr } from "../review/announcePr";
import { reviewPrComments } from "../reviewPrComments";
import { chainAfterRaise } from "./chainAfterRaise";
import { prsAnnounce } from "./prsAnnounce";

const MESSAGE = "PR: [Add widgets](https://github.com/Acme/widgets/pull/42)";
const log = vi.spyOn(console, "log").mockImplementation(() => {});
const error = vi.spyOn(console, "error").mockImplementation(() => {});
vi.spyOn(process, "exit").mockImplementation(() => {
	throw new Error("process.exit");
});

async function decision(message: string): Promise<string | undefined> {
	mockReadStdin.mockResolvedValue(
		JSON.stringify({
			hook_event_name: "PreToolUse",
			tool_name: "mcp__claude_ai_Slack__slack_send_message",
			tool_input: { channel_id: "C1", message },
		}),
	);
	log.mockClear();
	await cliHook();
	const output = log.mock.calls[0]?.[0];
	return output && JSON.parse(output).hookSpecificOutput.permissionDecision;
}

const useSession = (id: string) => vi.stubEnv("ASSIST_SESSION_ID", id);

let dir: string;

beforeEach(() => {
	vi.clearAllMocks();
	dir = mkdtempSync(join(tmpdir(), "prs-announce-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	vi.stubEnv("ASSIST_SESSION", "1");
	useSession("s1");
	vi.mocked(loadConfig).mockReturnValue(
		makeAssistConfig({ prs: { slack: "#prs" } }),
	);
	gh.mockImplementation((_file: string, args: string[]) =>
		JSON.stringify({
			title: "Add widgets",
			url: `https://github.com/Acme/widgets/pull/${args[2]}`,
		}),
	);
	requestPromptSession.mockResolvedValue("s2");
	awaitPreviewApproval.mockReset().mockResolvedValue({ decision: "approve" });
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(dir, { recursive: true, force: true });
});

describe("prsAnnounce for a PR the user chose to announce", () => {
	it.each([
		["raising it", () => chainAfterRaise(42, { announceAfter: true })],
		["a review", () => announcePr(42)],
		[
			"addressing its comments",
			() => reviewPrComments("42", { announce: true }),
		],
	])("posts once without a preview after %s", async (_name, choose) => {
		await choose();
		useSession("s2");
		await prsAnnounce("42");

		expect(awaitPreviewApproval).not.toHaveBeenCalled();
		expect(log).toHaveBeenLastCalledWith(MESSAGE);
		expect(await decision(MESSAGE)).toBeUndefined();
		expect(await decision(MESSAGE)).toBe("deny");
	});

	it("previews a second announcement of the same choice", async () => {
		await announcePr(42);
		await prsAnnounce("42");
		await prsAnnounce("42");

		expect(awaitPreviewApproval).toHaveBeenCalledTimes(1);
	});

	it("denies a send whose text the agent changed", async () => {
		await announcePr(42);
		await prsAnnounce("42");

		expect(await decision(`${MESSAGE} please review`)).toBe("deny");
		expect(await decision(MESSAGE)).toBeUndefined();
	});

	it("starts with the repo when prs.slackPrefix is on", async () => {
		vi.mocked(loadConfig).mockReturnValue(
			makeAssistConfig({ prs: { slack: "#prs", slackPrefix: true } }),
		);
		await announcePr(42);
		await prsAnnounce("42");

		expect(await decision(`\`Acme/widgets\` ${MESSAGE}`)).toBeUndefined();
	});
});

describe("prsAnnounce for a PR the user did not choose to announce", () => {
	const reject = () =>
		awaitPreviewApproval.mockImplementation(() => {
			throw new Error("process.exit");
		});

	it("previews the message, then allows it once approved", async () => {
		await prsAnnounce("42");

		expect(awaitPreviewApproval).toHaveBeenCalledWith(
			expect.any(String),
			expect.objectContaining({
				title: "Post to #prs",
				body: MESSAGE,
				kind: "slack-post",
			}),
			expect.anything(),
		);
		expect(await decision(MESSAGE)).toBeUndefined();
	});

	it("allows nothing when rejected, and says how to preview a revision", async () => {
		reject();
		await expect(prsAnnounce("42")).rejects.toThrow("process.exit");

		expect(await decision(MESSAGE)).toBe("deny");
		const path = join(dir, "slack", "acme-widgets-42.md");
		expect(readFileSync(path, "utf8")).toBe(`${MESSAGE}\n`);
		expect(awaitPreviewApproval.mock.calls[0][2].rejectionAdvice).toContain(
			`assist slack post '#prs' --body - < '${path}'`,
		);
	});

	it("does not borrow the choice made for another PR", async () => {
		await announcePr(41);
		reject();

		await expect(prsAnnounce("42")).rejects.toThrow("process.exit");
	});

	it("does not renew the choice when a comments pass is resumed", async () => {
		await reviewPrComments("42", { announce: true, resumeSessionId: "c1" });
		await prsAnnounce("42");

		expect(awaitPreviewApproval).toHaveBeenCalledTimes(1);
	});
});

describe("prsAnnounce when the PR cannot be read", () => {
	it("still starts the announce session, warning that approval is needed", async () => {
		gh.mockImplementation(() => {
			throw new Error("gh exploded");
		});
		await announcePr(42);

		expect(requestPromptSession).toHaveBeenCalled();
		expect(error).toHaveBeenCalledWith(
			expect.stringContaining("will need approval: gh exploded"),
		);
	});

	it.each(["abc", "0", "--web"])(
		"rejects %s as a PR number",
		async (number) => {
			await expect(prsAnnounce(number)).rejects.toThrow("process.exit");
			expect(gh).not.toHaveBeenCalled();
		},
	);
});
