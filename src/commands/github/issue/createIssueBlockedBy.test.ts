import { execFileSync as execFileSyncFn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

const execFileSync = vi.mocked(execFileSyncFn);
const mockRequestPreviewDecision = vi.fn();
const runGhGraphqlJson = vi.fn();
const mockReadStdin = vi.fn();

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
vi.mock("../../backlog/import/readStdinBuffer", () => ({
	readStdinBuffer: () => mockReadStdin(),
}));

import { createIssue } from "./createIssue";

const TITLES: Record<string, string> = {
	"acme/widgets#41": "Configure features",
	"acme/widgets#42": "Feature access",
	"acme/platform#7": "Region settings API",
	"acme/widgets#100": "New issue",
	"acme/widgets#101": "New issue",
};
const url = (slug: string, n: number) =>
	`https://github.com/${slug}/issues/${n}`;
const NEW_ISSUE = { title: "Resume builder", body: "Details" };

let refusedId: string | undefined;

function graphqlReply(query: string, variables: Record<string, unknown> = {}) {
	if (query.includes("issue(number:")) {
		const key = `${variables.owner}/${variables.repo}#${variables.number}`;
		const title = TITLES[key];
		return JSON.stringify({
			data: { repository: { issue: title ? { id: key, title } : null } },
		});
	}
	if (refusedId && variables.blockingIssueId === refusedId)
		throw new Error("HTTP 403");
	return JSON.stringify({ data: {} });
}

function linkCalls() {
	return runGhGraphqlJson.mock.calls
		.filter(([query]) => String(query).includes("addBlockedBy"))
		.map(([, { issueId, blockingIssueId }]) => [issueId, blockingIssueId]);
}

function errors(): string {
	return vi
		.mocked(console.error)
		.mock.calls.map((call) => call.join(" "))
		.join("\n");
}

function webSession(decision: "approve" | "reject"): void {
	process.env.ASSIST_SESSION = "1";
	process.env.ASSIST_SESSION_ID = "s1";
	mockRequestPreviewDecision.mockResolvedValue({ decision });
}

function batch(issues: unknown): { json: string } {
	mockReadStdin.mockResolvedValue(Buffer.from(JSON.stringify(issues)));
	return { json: "-" };
}

function previewed(): { body: string; metadata?: unknown } {
	expect(mockRequestPreviewDecision).toHaveBeenCalledTimes(1);
	return mockRequestPreviewDecision.mock.calls[0]?.[0];
}

beforeEach(() => {
	refusedId = undefined;
	mockRequestPreviewDecision.mockReset();
	runGhGraphqlJson.mockReset();
	runGhGraphqlJson.mockImplementation(graphqlReply);
	execFileSync.mockReset();
	execFileSync
		.mockReturnValueOnce(`${url("acme/widgets", 100)}\n`)
		.mockReturnValueOnce(`${url("acme/widgets", 101)}\n`);
	process.env.ASSIST_STORE_DIR = mkdtempSync(
		join(tmpdir(), "assist-create-blocked-by-"),
	);
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
	vi.spyOn(console, "log").mockImplementation(() => {});
	vi.spyOn(console, "error").mockImplementation(() => {});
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

describe("createIssue --blocked-by", () => {
	it("previews each link once and sets them on the created issue", async () => {
		webSession("approve");

		await createIssue({
			...NEW_ISSUE,
			blockedBy: ["41", "acme/widgets#41", "acme/platform#7"],
		});

		expect(previewed().metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{
				label: "Add blocked by",
				value: "#41 Configure features",
				url: url("acme/widgets", 41),
				icon: "blocked",
			},
			{
				label: "Add blocked by",
				value: "acme/platform#7 Region settings API",
				url: url("acme/platform", 7),
				icon: "blocked",
			},
		]);
		expect(linkCalls()).toEqual([
			["acme/widgets#100", "acme/widgets#41"],
			["acme/widgets#100", "acme/platform#7"],
		]);
	});

	it("sets the links directly outside a web session", async () => {
		await createIssue({ ...NEW_ISSUE, blockedBy: ["41"] });

		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(linkCalls()).toEqual([["acme/widgets#100", "acme/widgets#41"]]);
	});

	it("creates nothing when the preview is rejected", async () => {
		webSession("reject");

		await expect(
			createIssue({ ...NEW_ISSUE, blockedBy: ["41"] }),
		).rejects.toThrow("process.exit");

		expect(execFileSync).not.toHaveBeenCalled();
		expect(linkCalls()).toEqual([]);
	});

	it("fails before previewing when an issue cannot be read", async () => {
		webSession("approve");

		await expect(
			createIssue({ ...NEW_ISSUE, blockedBy: ["41", "99"] }),
		).rejects.toThrow("process.exit");

		expect(errors()).toContain("acme/widgets#99 could not be read");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("names the created issue, the refused link and the added one, then exits non-zero", async () => {
		webSession("approve");
		refusedId = "acme/widgets#41";

		await expect(
			createIssue({ ...NEW_ISSUE, blockedBy: ["41", "42"] }),
		).rejects.toThrow("process.exit");

		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errors()).toContain(
			`The issue was created at ${url("acme/widgets", 100)}, but adding its Blocked by link to acme/widgets#41 failed: HTTP 403; it is now blocked by acme/widgets#42`,
		);
	});
});

describe("createIssue --json blockedBy", () => {
	it("lists each issue's links in the preview and sets them on that issue", async () => {
		webSession("approve");

		await createIssue(
			batch([
				{ title: "Implement", blockedBy: 41 },
				{ title: "Test AC", blockedBy: ["acme/widgets#42", "acme/platform#7"] },
			]),
		);

		expect(previewed().body).toBe(
			[
				"**Repository:** acme/widgets",
				"",
				`1. Implement · blocked by [#41 Configure features](${url("acme/widgets", 41)})`,
				`2. Test AC · blocked by [#42 Feature access](${url("acme/widgets", 42)}) · blocked by [acme/platform#7 Region settings API](${url("acme/platform", 7)})`,
			].join("\n"),
		);
		expect(linkCalls()).toEqual([
			["acme/widgets#100", "acme/widgets#41"],
			["acme/widgets#101", "acme/widgets#42"],
			["acme/widgets#101", "acme/platform#7"],
		]);
	});

	it("lists a link every issue shares once, above the issues", async () => {
		webSession("approve");

		await createIssue(
			batch([
				{ title: "Implement", blockedBy: "41" },
				{ title: "Test AC", blockedBy: [41] },
			]),
		);

		expect(previewed().body).toContain(
			`**Blocked by:** [#41 Configure features](${url("acme/widgets", 41)})\n\n1. Implement\n2. Test AC`,
		);
	});

	it("previews and creates nothing when a blocking issue cannot be read", async () => {
		webSession("approve");

		await expect(
			createIssue(
				batch([{ title: "Implement" }, { title: "Test AC", blockedBy: [99] }]),
			),
		).rejects.toThrow("process.exit");

		expect(errors()).toContain(
			'Issue 2 ("Test AC"): acme/widgets#99 could not be read',
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("stops the batch at a refused link, naming the issue created and the one not", async () => {
		webSession("approve");
		refusedId = "acme/widgets#41";

		await expect(
			createIssue(
				batch([
					{ title: "Implement", blockedBy: [41, 42] },
					{ title: "Test AC" },
				]),
			),
		).rejects.toThrow("process.exit");

		expect(errors()).toContain(
			`Batch stopped at Issue 1 ("Implement"): it was created at ${url("acme/widgets", 100)}, but adding its Blocked by link to acme/widgets#41 failed: HTTP 403; it is now blocked by acme/widgets#42`,
		);
		expect(errors()).toContain('Not created:\n  Issue 2 ("Test AC")');
	});

	it("refuses --blocked-by alongside --json", async () => {
		await expect(
			createIssue({ ...batch([{ title: "Implement" }]), blockedBy: ["41"] }),
		).rejects.toThrow("process.exit");

		expect(errors()).toContain("can't be combined");
	});
});
