import { execFileSync as execFileSyncFn } from "node:child_process";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

const execFileSync = vi.mocked(execFileSyncFn);
const mockRequestPreviewDecision = vi.fn();
const mockGetRepoInfo = vi.fn();

vi.mock("node:child_process", async () =>
	(
		await vi.importActual<typeof childProcessMockModule>(
			"../../../test/mocks/childProcessMock",
		)
	).childProcessMock(),
);
vi.mock("../../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: (...args: unknown[]) =>
		mockRequestPreviewDecision(...args),
}));
vi.mock("../../prs/shared", () => ({
	getRepoInfo: () => mockGetRepoInfo(),
}));

import { editIssueComment } from "./editIssueComment";

const COMMENT_URL =
	"https://github.com/acme/widgets/issues/7#issuecomment-12345";
const COMMENT_JSON = JSON.stringify({
	html_url: COMMENT_URL,
	issue_url: "https://api.github.com/repos/acme/widgets/issues/7",
	body: "Original details",
	updated_at: "2026-08-01T00:00:00Z",
});

function patchCalls() {
	return execFileSync.mock.calls.filter(
		([, args]) => Array.isArray(args) && args.includes("PATCH"),
	);
}

beforeEach(() => {
	execFileSync.mockReset();
	execFileSync.mockReturnValue(COMMENT_JSON);
	mockRequestPreviewDecision.mockReset();
	mockGetRepoInfo.mockReset();
	mockGetRepoInfo.mockReturnValue({ org: "acme", repo: "widgets" });
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
	vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
	vi.restoreAllMocks();
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
});

function exitThrows() {
	vi.spyOn(process, "exit").mockImplementation((() => {
		throw new Error("process.exit");
	}) as never);
}

describe("editIssueComment arguments", () => {
	it("requires a body", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(editIssueComment("12345", {})).rejects.toThrow("process.exit");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("requires a numeric comment id", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			editIssueComment("issuecomment-12345", { body: "Details" }),
		).rejects.toThrow("process.exit");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("patches the comment on the current repo", async () => {
		await editIssueComment("12345", { body: "Fixed in the latest release." });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"api",
				"-X",
				"PATCH",
				"repos/acme/widgets/issues/comments/12345",
				"--input",
				"-",
			],
			expect.objectContaining({
				input: JSON.stringify({ body: "Fixed in the latest release." }),
			}),
		);
	});

	it("patches the comment on the target repo", async () => {
		await editIssueComment("12345", { body: "Details", repo: "other/thing" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			expect.arrayContaining(["repos/other/thing/issues/comments/12345"]),
			expect.anything(),
		);
	});

	it("rejects a body referencing claude", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			editIssueComment("12345", { body: "Claude looked into this." }),
		).rejects.toThrow("process.exit");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("rejects a body referencing a backlog item", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			editIssueComment("12345", { body: "Tracked as a706." }),
		).rejects.toThrow("process.exit");
		expect(execFileSync).not.toHaveBeenCalled();
	});
});

describe("editIssueComment fetch", () => {
	it("fetches the comment from the target repo before patching", async () => {
		await editIssueComment("12345", { body: "Details", repo: "other/thing" });

		expect(execFileSync.mock.calls[0]?.slice(0, 2)).toEqual([
			"gh",
			["api", "repos/other/thing/issues/comments/12345"],
		]);
	});

	it("exits non-zero without a preview or patch when the comment cannot be fetched", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		execFileSync.mockImplementation(() => {
			throw new Error("HTTP 404");
		});

		await expect(
			editIssueComment("12345", { body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(errorSpy.mock.calls[0]?.[0]).toContain(
			"Could not fetch acme/widgets comment 12345",
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(patchCalls()).toHaveLength(0);
	});

	it.each([
		["urls", "{}"],
		[
			"updated time",
			JSON.stringify({ ...JSON.parse(COMMENT_JSON), updated_at: undefined }),
		],
		["body", JSON.stringify({ ...JSON.parse(COMMENT_JSON), body: undefined })],
	])(
		"exits non-zero when the fetched comment lacks its %s",
		async (_, json) => {
			vi.spyOn(console, "error").mockImplementation(() => {});
			exitThrows();
			execFileSync.mockReturnValue(json);

			await expect(
				editIssueComment("12345", { body: "Details" }),
			).rejects.toThrow("process.exit");
			expect(patchCalls()).toHaveLength(0);
		},
	);
});

describe("editIssueComment preview", () => {
	it("patches without a preview outside a web session", async () => {
		await editIssueComment("12345", { body: "Details" });

		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).toHaveBeenCalled();
	});

	it("previews the replacement in a web session and patches on approval", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await editIssueComment("12345", { body: "Details" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				sessionId: "s1",
				title: "Amend comment on acme/widgets#7",
				titleLink: { reference: "acme/widgets#7", url: COMMENT_URL },
				body: "Details",
				previousBody: "Original details",
				kind: "github-issue-comment",
				prNumber: null,
			}),
		);
		expect(patchCalls().map(([, , options]) => options)).toEqual([
			expect.objectContaining({ input: JSON.stringify({ body: "Details" }) }),
		]);
	});

	it("exits non-zero without patching when the preview is rejected", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			reason: "too terse",
		});

		await expect(
			editIssueComment("12345", { body: "Details" }),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("too terse");
		expect(patchCalls()).toHaveLength(0);
	});

	it("refuses to patch when the reviewer dropped screenshots into the amend", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			screenshots: [{ path: "/s/a.png", alt: "a" }],
		});

		await expect(
			editIssueComment("12345", { body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(errorSpy.mock.calls[0]?.[0]).toContain("left unchanged");
		expect(patchCalls()).toHaveLength(0);
	});
});

describe("editIssueComment changed during review", () => {
	function approveAfter(change: () => void) {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockImplementation(async () => {
			change();
			return { decision: "approve" };
		});
	}

	it.each([
		["updated time moved", { updated_at: "2026-08-01T00:05:00Z" }],
		["body changed within the same second", { body: "Someone else's edit" }],
	])("saves nothing when the %s", async (_, change) => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		approveAfter(() =>
			execFileSync.mockReturnValue(
				JSON.stringify({ ...JSON.parse(COMMENT_JSON), ...change }),
			),
		);

		await expect(
			editIssueComment("12345", { body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errorSpy.mock.calls[0]?.[0]).toContain(
			"acme/widgets comment 12345 was updated on GitHub after it was fetched",
		);
		expect(patchCalls()).toHaveLength(0);
	});

	it("saves nothing when the comment can no longer be fetched", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		approveAfter(() =>
			execFileSync.mockImplementation(() => {
				throw new Error("HTTP 404");
			}),
		);

		await expect(
			editIssueComment("12345", { body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errorSpy.mock.calls[0]?.[0]).toContain("Nothing was saved");
		expect(patchCalls()).toHaveLength(0);
	});

	it("saves an unchanged comment after checking it again", async () => {
		approveAfter(() => execFileSync.mockClear());

		await editIssueComment("12345", { body: "Details" });

		expect(execFileSync.mock.calls.map(([, args]) => args)).toEqual([
			["api", "repos/acme/widgets/issues/comments/12345"],
			expect.arrayContaining(["PATCH"]),
		]);
	});
});
