import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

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
vi.mock("./readGhTokenScopes", () => ({
	readGhTokenScopes: () => ["repo", "project"],
}));

import { createIssue } from "./createIssue";
import { graphqlReplies } from "./createIssueFixtures/graphqlReplies";

const TYPES = [{ id: "IT_task", name: "Task" }];
const url = (n: number) => `https://github.com/acme/widgets/issues/${n}`;

function stdinIssues(issues: unknown): void {
	mockReadStdin.mockResolvedValue(Buffer.from(JSON.stringify(issues)));
}

function ghCreateCalls() {
	return vi
		.mocked(execFileSync)
		.mock.calls.filter(
			(call) =>
				call[0] === "gh" &&
				(call[1] as string[])[0] === "issue" &&
				(call[1] as string[])[1] === "create",
		)
		.map((call) => call[1] as string[]);
}

function createReturnsInOrder(...numbers: number[]): void {
	for (const n of numbers)
		vi.mocked(execFileSync).mockReturnValueOnce(`${url(n)}\n` as never);
}

function errors(): string {
	return vi
		.mocked(console.error)
		.mock.calls.map((call) => call.join(" "))
		.join("\n");
}

function exitThrows() {
	vi.spyOn(process, "exit").mockImplementation((() => {
		throw new Error("process.exit");
	}) as never);
}

function webSession() {
	process.env.ASSIST_SESSION = "1";
	process.env.ASSIST_SESSION_ID = "s1";
}

const SUBTASKS = [
	{
		title: "Implement",
		type: "Task",
		parent: 5,
		assignees: ["octocat"],
	},
	{ title: "Test AC", body: "Run every criterion", labels: "qa,uat" },
	{ title: "Deploy to UAT", assignees: "hubot" },
];

const WORLD = {
	orgTypes: TYPES,
	labels: ["qa", "uat"],
	assignable: ["octocat", "hubot"],
};

beforeEach(() => {
	vi.mocked(execFileSync).mockReset();
	mockRequestPreviewDecision.mockReset();
	runGhGraphqlJson.mockReset();
	runGhGraphqlJson.mockImplementation(graphqlReplies(WORLD));
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
	process.env.ASSIST_STORE_DIR = mkdtempSync(join(tmpdir(), "assist-batch-"));
	vi.spyOn(console, "log").mockImplementation(() => {});
	vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
	vi.restoreAllMocks();
	delete process.env.ASSIST_STORE_DIR;
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
});

describe("createIssue --json batch", () => {
	it("creates every issue in order with its own options and prints each URL", async () => {
		createReturnsInOrder(7, 8, 9);
		stdinIssues(SUBTASKS);

		await createIssue({ json: "-" });

		expect(ghCreateCalls()).toEqual([
			[
				"issue",
				"create",
				"--title",
				"Implement",
				"--body",
				"",
				"--assignee",
				"octocat",
			],
			[
				"issue",
				"create",
				"--title",
				"Test AC",
				"--body",
				"Run every criterion",
				"--label",
				"qa",
				"--label",
				"uat",
			],
			[
				"issue",
				"create",
				"--title",
				"Deploy to UAT",
				"--body",
				"",
				"--assignee",
				"hubot",
			],
		]);
		expect(vi.mocked(console.log).mock.calls).toEqual([
			[url(7)],
			[url(8)],
			[url(9)],
		]);
		const mutations = runGhGraphqlJson.mock.calls.map((call) =>
			String(call[0]),
		);
		expect(mutations.some((q) => q.includes("updateIssueIssueType"))).toBe(
			true,
		);
		expect(mutations.some((q) => q.includes("addSubIssue"))).toBe(true);
	});

	it("previews the whole batch once, one line per issue with its differing metadata and body", async () => {
		webSession();
		createReturnsInOrder(7, 8, 9);
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		stdinIssues(SUBTASKS);

		await createIssue({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledTimes(1);
		const request = mockRequestPreviewDecision.mock.calls[0]?.[0] as {
			title: string;
			body: string;
			kind: string;
		};
		expect(request.kind).toBe("github-issue");
		expect(request.title).toBe("Create 3 GitHub issues");
		expect(request.body).toContain(
			"## [#5 Parent 5](https://github.com/acme/widgets/issues/5)\n\n1. Implement · type Task · assigned octocat",
		);
		expect(request.body).toContain("## No parent\n\n2. Test AC");
		expect(request.body).toContain("2. Test AC · labelled qa, uat");
		expect(request.body).toContain("   Run every criterion");
		expect(request.body).toContain("3. Deploy to UAT · assigned hubot");
		expect(request.body).not.toContain("_No body_");
		expect(ghCreateCalls()).toHaveLength(3);
	});

	it("says the approved batch is now being created before creating it", async () => {
		webSession();
		const order: string[] = [];
		vi.mocked(console.log).mockImplementation((line: string) => {
			order.push(line);
		});
		createReturnsInOrder(7, 8, 9);
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		stdinIssues(SUBTASKS);

		await createIssue({ json: "-" });

		const approved = order.findIndex((line) =>
			line.startsWith(
				"Approved and now running: creating 3 GitHub issues one after another.",
			),
		);
		expect(approved).toBeGreaterThan(-1);
		expect(order.slice(approved + 1)).toEqual([url(7), url(8), url(9)]);
	});

	it("groups the batch by parent, reading each parent's title once, and creates in the previewed order", async () => {
		webSession();
		createReturnsInOrder(7, 8, 9, 10);
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		stdinIssues([
			{ title: "Release notes" },
			{ title: "Implement", parent: 5 },
			{ title: "Design", parent: 6 },
			{ title: "Test AC", parent: 5 },
		]);

		await createIssue({ json: "-" });

		const [request] = mockRequestPreviewDecision.mock.calls[0] ?? [];
		expect((request as { body: string }).body).toBe(
			[
				"**Repository:** acme/widgets",
				"",
				"## [#5 Parent 5](https://github.com/acme/widgets/issues/5)",
				"",
				"1. Implement",
				"2. Test AC",
				"",
				"## [#6 Parent 6](https://github.com/acme/widgets/issues/6)",
				"",
				"3. Design",
				"",
				"## No parent",
				"",
				"4. Release notes",
			].join("\n"),
		);
		expect(ghCreateCalls().map((args) => args[3])).toEqual([
			"Implement",
			"Test AC",
			"Design",
			"Release notes",
		]);
		const titleReads = runGhGraphqlJson.mock.calls.filter((call) =>
			String(call[0]).includes("{ title }"),
		);
		expect(titleReads.map((call) => call[1])).toEqual([
			{ owner: "acme", repo: "widgets", number: 5 },
			{ owner: "acme", repo: "widgets", number: 6 },
		]);
	});

	it("lists the repository of an issue that has no other metadata", async () => {
		webSession();
		createReturnsInOrder(7);
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		stdinIssues([{ title: "Implement" }]);

		await createIssue({ json: "-" });

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0] as {
			body: string;
		};
		const { body } = request;
		expect(body).toBe("1. Implement · in acme/widgets");
	});

	it("creates nothing when the batch is rejected", async () => {
		webSession();
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({ decision: "reject" });
		stdinIssues(SUBTASKS);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");
		expect(ghCreateCalls()).toHaveLength(0);
		expect(vi.mocked(console.log).mock.calls.flat().join("\n")).not.toContain(
			"Approved and now running",
		);
	});

	it("creates nothing when the batch preview was edited in the pane", async () => {
		webSession();
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			body: "edited",
		});
		stdinIssues(SUBTASKS);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");
		expect(ghCreateCalls()).toHaveLength(0);
		expect(errors()).toContain("edited in the pane");
	});

	it.each([
		["type", { type: "Epic" }],
		["parent", { parent: 99 }],
		["project", { project: 3 }],
		["status", { status: "Done" }],
		["label", { labels: ["nope"] }],
		["milestone", { milestone: "v9" }],
		["assignee", { assignees: ["stranger"] }],
	])(
		"previews and creates nothing when an issue's %s fails to resolve",
		async (_name, bad) => {
			webSession();
			exitThrows();
			runGhGraphqlJson.mockImplementation(
				graphqlReplies({ ...WORLD, parentExists: false, project: null }),
			);
			stdinIssues([{ title: "Implement" }, { title: "Test AC", ...bad }]);

			await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");
			expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
			expect(ghCreateCalls()).toHaveLength(0);
			expect(errors()).toContain('Issue 2 ("Test AC")');
		},
	);

	it("lists every issue that fails to resolve", async () => {
		exitThrows();
		stdinIssues([
			{ title: "Implement", assignees: ["stranger"] },
			{ title: "Test AC", labels: ["nope"] },
		]);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");
		expect(errors()).toContain('Issue 1 ("Implement")');
		expect(errors()).toContain('Issue 2 ("Test AC")');
	});

	it("stops at the first failed create and lists what was and wasn't created", async () => {
		exitThrows();
		createReturnsInOrder(7);
		vi.mocked(execFileSync).mockImplementationOnce(() => {
			throw Object.assign(new Error("Command failed"), {
				stderr: "HTTP 422: Validation Failed",
			});
		});
		stdinIssues(SUBTASKS);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");

		expect(ghCreateCalls()).toHaveLength(2);
		const output = errors();
		expect(output).toContain(
			'Batch stopped at Issue 2 ("Test AC"): it was not created: gh could not create it: HTTP 422: Validation Failed',
		);
		expect(output).toContain(`Created before it:\n  ${url(7)}`);
		expect(output).toContain('Not created:\n  Issue 3 ("Deploy to UAT")');
	});

	it("reports an issue created whose metadata then failed", async () => {
		exitThrows();
		createReturnsInOrder(7, 8);
		const replies = graphqlReplies(WORLD);
		runGhGraphqlJson.mockImplementation((query: string, variables) => {
			if (query.includes("updateIssueIssueType"))
				throw new Error("type refused");
			return replies(query, variables);
		});
		stdinIssues([{ title: "Implement", type: "Task" }, { title: "Test AC" }]);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");

		expect(ghCreateCalls()).toHaveLength(1);
		expect(errors()).toContain(
			`Batch stopped at Issue 1 ("Implement"): it was created at ${url(7)}, but setting its issue type to Task failed: type refused`,
		);
		expect(errors()).toContain("No issue was created before it.");
	});

	it("refuses to combine --json with other create options", async () => {
		exitThrows();
		stdinIssues(SUBTASKS);

		await expect(
			createIssue({ json: "-", title: "Implement", label: [], assignee: [] }),
		).rejects.toThrow("process.exit");
		expect(errors()).toContain("can't be combined");
		expect(ghCreateCalls()).toHaveLength(0);
	});

	it("refuses an empty batch", async () => {
		exitThrows();
		stdinIssues([]);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");
		expect(ghCreateCalls()).toHaveLength(0);
	});

	it("refuses an issue without a title", async () => {
		exitThrows();
		stdinIssues([{ body: "No title" }]);

		await expect(createIssue({ json: "-" })).rejects.toThrow("process.exit");
		expect(ghCreateCalls()).toHaveLength(0);
	});
});
