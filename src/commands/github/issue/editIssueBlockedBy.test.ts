import { execFileSync as execFileSyncFn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

const execFileSync = vi.mocked(execFileSyncFn);
const mockRequestPreviewDecision = vi.fn();
const runGhGraphqlJson = vi.fn();

vi.mock("node:child_process", async () =>
	(
		await vi.importActual<typeof childProcessMockModule>(
			"../../../test/mocks/childProcessMock",
		)
	).childProcessMock(),
);
vi.mock("../../prs/shared", () => ({
	getRepoInfo: () => ({ org: "acme", repo: "widgets" }),
}));
vi.mock("../../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: (...args: unknown[]) =>
		mockRequestPreviewDecision(...args),
}));
vi.mock("../../../shared/runGhGraphqlJson", () => ({
	runGhGraphqlJson: (...args: unknown[]) => runGhGraphqlJson(...args),
}));

import { editIssue } from "./editIssue";

const TITLES: Record<string, string> = {
	"acme/widgets#7": "Epic",
	"acme/widgets#14": "Sign-up form",
	"acme/widgets#41": "Configure features",
	"acme/widgets#42": "Feature access",
	"acme/platform#7": "Region settings API",
};

type Spy = { mock: { calls: unknown[][] } };

let refusedId: string | undefined;
let logSpy: Spy;
let errorSpy: Spy;

function graphqlReply(query: string, variables: Record<string, unknown> = {}) {
	if (query.includes("issue(number:")) {
		const key = `${variables.owner}/${variables.repo}#${variables.number}`;
		if (!TITLES[key]) throw new Error("Could not resolve to an Issue");
		return JSON.stringify({
			data: { repository: { issue: { id: key, title: TITLES[key] } } },
		});
	}
	if (query.includes("blockedBy(first:")) {
		return JSON.stringify({
			data: { node: { blockedBy: { nodes: [{ id: "acme/widgets#14" }] } } },
		});
	}
	if (refusedId && variables.blockingIssueId === refusedId)
		throw new Error("HTTP 403");
	return JSON.stringify({ data: {} });
}

function linkCalls(mutation = "addBlockedBy") {
	return runGhGraphqlJson.mock.calls
		.filter(([query]) => String(query).includes(mutation))
		.map(([, variables]) => variables);
}

function ghCalls(verb: string) {
	return execFileSync.mock.calls.filter((call) => call[1]?.[1] === verb);
}

function text(spy: Spy): string {
	return spy.mock.calls.map((call) => call.join(" ")).join("\n");
}

function webSession(decision: "approve" | "reject"): void {
	process.env.ASSIST_SESSION = "1";
	process.env.ASSIST_SESSION_ID = "s1";
	mockRequestPreviewDecision.mockResolvedValue({ decision });
}

beforeEach(() => {
	refusedId = undefined;
	mockRequestPreviewDecision.mockReset();
	runGhGraphqlJson.mockReset();
	runGhGraphqlJson.mockImplementation(graphqlReply);
	execFileSync.mockReset();
	execFileSync.mockImplementation((_command, args) =>
		args?.[1] === "view"
			? JSON.stringify({
					title: "Feature access",
					body: "Depends on Configure features",
					updatedAt: "2026-08-01T00:00:00Z",
					url: "https://github.com/acme/widgets/issues/42",
				})
			: "",
	);
	process.env.ASSIST_STORE_DIR = mkdtempSync(
		join(tmpdir(), "assist-issue-blocked-by-"),
	);
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
	logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
	errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
	vi.spyOn(process, "exit").mockImplementation((() => {
		throw new Error("process.exit");
	}) as never);
});

afterEach(() => {
	vi.restoreAllMocks();
	delete process.env.ASSIST_STORE_DIR;
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
});

describe("editIssue --blocked-by", () => {
	it("previews each link with the proposed body, naming the repo only when it differs", async () => {
		webSession("approve");

		await editIssue("42", {
			body: "# New",
			blockedBy: ["41", "https://github.com/acme/platform/issues/7"],
		});

		expect(mockRequestPreviewDecision).toHaveBeenCalledTimes(1);
		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				body: "# New",
				metadata: [
					{
						label: "Add blocked by",
						value: "#41 Configure features",
						url: "https://github.com/acme/widgets/issues/41",
						icon: "blocked",
					},
					{
						label: "Add blocked by",
						value: "acme/platform#7 Region settings API",
						url: "https://github.com/acme/platform/issues/7",
						icon: "blocked",
					},
				],
			}),
		);
	});

	it("applies the title, body, parent and links on one approval", async () => {
		webSession("approve");

		await editIssue("42", {
			title: "Access",
			body: "# New",
			parent: "7",
			blockedBy: ["41"],
		});

		expect(mockRequestPreviewDecision).toHaveBeenCalledTimes(1);
		expect(ghCalls("edit")).toHaveLength(1);
		expect(linkCalls()).toEqual([
			{ issueId: "acme/widgets#42", blockingIssueId: "acme/widgets#41" },
		]);
		expect(text(logSpy)).toContain(
			"acme/widgets#42 is now a sub-issue of acme/widgets#7",
		);
		expect(text(logSpy)).toContain(
			"acme/widgets#42 is now blocked by acme/widgets#41",
		);
	});

	it("leaves the body alone when only a link is given", async () => {
		webSession("approve");

		await editIssue("42", { blockedBy: ["41"] });

		expect(ghCalls("edit")).toEqual([]);
		expect(linkCalls()).toHaveLength(1);
	});

	it("adds no link when the preview is rejected", async () => {
		webSession("reject");

		await expect(editIssue("42", { blockedBy: ["41"] })).rejects.toThrow(
			"process.exit",
		);

		expect(linkCalls()).toEqual([]);
	});

	it.each([
		["an unreadable issue", ["41", "99"], "acme/widgets#99 could not be read"],
		["a malformed reference", ["nonsense"], 'Could not read "nonsense"'],
		["the issue itself", ["42"], "acme/widgets#42 cannot block itself"],
		[
			"an existing link",
			["41", "14"],
			"acme/widgets#42 is already blocked by acme/widgets#14",
		],
	])("fails before previewing on %s", async (_name, blockedBy, message) => {
		webSession("approve");

		await expect(
			editIssue("42", { title: "Access", blockedBy }),
		).rejects.toThrow("process.exit");

		expect(text(errorSpy)).toContain(message);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(ghCalls("edit")).toEqual([]);
		expect(linkCalls()).toEqual([]);
	});

	it("adds an issue named twice once", async () => {
		await editIssue("42", { blockedBy: ["41", "acme/widgets#41"] });

		expect(linkCalls()).toHaveLength(1);
	});

	it("reports the applied links and the refused one, then exits non-zero", async () => {
		webSession("approve");
		refusedId = "acme/widgets#41";

		await expect(
			editIssue("42", { blockedBy: ["41", "acme/platform#7"] }),
		).rejects.toThrow("process.exit");

		expect(process.exit).toHaveBeenCalledWith(1);
		expect(text(errorSpy)).toContain(
			"Adding the Blocked by link from acme/widgets#42 to acme/widgets#41 failed: HTTP 403",
		);
		expect(text(logSpy)).toContain(
			"acme/widgets#42 is now blocked by acme/platform#7",
		);
	});

	it("applies the title and links directly outside a web session", async () => {
		await editIssue("42", { title: "Access", blockedBy: ["41"] });

		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(ghCalls("edit").map((call) => call[1])).toEqual([
			["issue", "edit", "42", "--title", "Access"],
		]);
		expect(linkCalls()).toHaveLength(1);
	});

	it("prints the usage when combined with --fetch", async () => {
		await expect(
			editIssue("42", { fetch: true, blockedBy: ["41"] }),
		).rejects.toThrow("process.exit");

		expect(text(errorSpy)).toContain("Usage:");
		expect(linkCalls()).toEqual([]);
	});
});

describe("editIssue --remove-blocked-by", () => {
	it("previews additions then struck-through removals, and applies both on one approval", async () => {
		webSession("approve");

		await editIssue("42", {
			title: "Access",
			blockedBy: ["41"],
			removeBlockedBy: ["14"],
		});

		expect(mockRequestPreviewDecision).toHaveBeenCalledTimes(1);
		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				metadata: [
					{
						label: "Add blocked by",
						value: "#41 Configure features",
						url: "https://github.com/acme/widgets/issues/41",
						icon: "blocked",
					},
					{
						label: "Remove blocked by",
						value: "#14 Sign-up form",
						url: "https://github.com/acme/widgets/issues/14",
						icon: "blocked",
						struck: true,
					},
				],
			}),
		);
		expect(ghCalls("edit")).toHaveLength(1);
		expect(linkCalls()).toEqual([
			{ issueId: "acme/widgets#42", blockingIssueId: "acme/widgets#41" },
		]);
		expect(linkCalls("removeBlockedBy")).toEqual([
			{ issueId: "acme/widgets#42", blockingIssueId: "acme/widgets#14" },
		]);
		expect(text(logSpy)).toContain(
			"acme/widgets#42 is no longer blocked by acme/widgets#14",
		);
	});

	it("removes no link when the preview is rejected", async () => {
		webSession("reject");

		await expect(editIssue("42", { removeBlockedBy: ["14"] })).rejects.toThrow(
			"process.exit",
		);

		expect(linkCalls("removeBlockedBy")).toEqual([]);
	});

	it.each([
		[
			"a link that does not exist",
			{ removeBlockedBy: ["14", "41"] },
			"acme/widgets#42 is not blocked by acme/widgets#41",
		],
		[
			"an unreadable issue",
			{ removeBlockedBy: ["99"] },
			"acme/widgets#99 could not be read",
		],
		[
			"a link both added and removed",
			{ blockedBy: ["14"], removeBlockedBy: ["acme/widgets#14"] },
			"the same link cannot be both added and removed: acme/widgets#14",
		],
	])("fails before previewing on %s", async (_name, links, message) => {
		webSession("approve");

		await expect(
			editIssue("42", { title: "Access", ...links }),
		).rejects.toThrow("process.exit");

		expect(text(errorSpy)).toContain(message);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(ghCalls("edit")).toEqual([]);
		expect(linkCalls()).toEqual([]);
		expect(linkCalls("removeBlockedBy")).toEqual([]);
	});

	it("reports the added link and the refused removal, then exits non-zero", async () => {
		webSession("approve");
		refusedId = "acme/widgets#14";

		await expect(
			editIssue("42", { blockedBy: ["41"], removeBlockedBy: ["14"] }),
		).rejects.toThrow("process.exit");

		expect(process.exit).toHaveBeenCalledWith(1);
		expect(text(logSpy)).toContain(
			"acme/widgets#42 is now blocked by acme/widgets#41",
		);
		expect(text(errorSpy)).toContain(
			"Removing the Blocked by link from acme/widgets#42 to acme/widgets#14 failed: HTTP 403",
		);
	});

	it("removes the link directly outside a web session", async () => {
		await editIssue("42", { removeBlockedBy: ["14"] });

		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(linkCalls("removeBlockedBy")).toHaveLength(1);
	});

	it("prints the usage when combined with --fetch", async () => {
		await expect(
			editIssue("42", { fetch: true, removeBlockedBy: ["14"] }),
		).rejects.toThrow("process.exit");

		expect(text(errorSpy)).toContain("Usage:");
	});
});
