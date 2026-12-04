import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

const mockRequestPreviewDecision = vi.fn();
const runGhGraphqlJson = vi.fn();
const readGhTokenScopes = vi.fn();
const mockReadStdin = vi.fn();
const stageScreenshots = vi.fn(async (shots: { path: string }[] = []) =>
	shots.map((s) => ({ ...s, path: `/staged/${basename(s.path)}` })),
);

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
vi.mock("../../prs/stageScreenshots", () => ({
	stageScreenshots: (...args: unknown[]) =>
		stageScreenshots(...(args as [{ path: string }[]])),
}));
vi.mock("../../backlog/import/readStdinBuffer", () => ({
	readStdinBuffer: () => mockReadStdin(),
}));
vi.mock("./readGhTokenScopes", () => ({
	readGhTokenScopes: () => readGhTokenScopes(),
}));

import { createIssue } from "./createIssue";

const ISSUE_URL = "https://github.com/acme/widgets/issues/7";
const CREATED_NUMBER = 7;

const STATUS_FIELD = {
	id: "F_status",
	options: [
		{ id: "OPT_backlog", name: "Backlog" },
		{ id: "OPT_done", name: "Done" },
	],
};

const PROJECT = { id: "PVT_1", title: "Roadmap", field: STATUS_FIELD };

type GraphqlWorld = {
	orgTypes?: { id: string; name: string }[];
	project?: { id: string; title: string; field?: unknown } | null;
	projectRoot?: "organization" | "user";
	labels?: string[];
	milestones?: string[];
	parentExists?: boolean;
	assignable?: string[];
	viewer?: string;
};

function graphqlReplies(world: GraphqlWorld = {}) {
	return (query: string, variables?: Record<string, unknown>) => {
		if (query.includes("assignableUsers(")) {
			const wanted = String(variables?.query).toLowerCase();
			return JSON.stringify({
				data: {
					repository: {
						assignableUsers: {
							nodes: (world.assignable ?? [])
								.filter((login) => login.toLowerCase().includes(wanted))
								.map((login) => ({ login })),
						},
					},
				},
			});
		}
		if (query.includes("viewer {")) {
			return JSON.stringify({ data: { viewer: { login: world.viewer } } });
		}
		if (query.includes("milestones(first:")) {
			return JSON.stringify({
				data: {
					repository: {
						milestones: {
							nodes: (world.milestones ?? []).map((title) => ({ title })),
							pageInfo: { hasNextPage: false, endCursor: null },
						},
					},
				},
			});
		}
		if (query.includes("labels(first:")) {
			return JSON.stringify({
				data: {
					repository: {
						labels: {
							nodes: (world.labels ?? []).map((name) => ({ name })),
							pageInfo: { hasNextPage: false, endCursor: null },
						},
					},
				},
			});
		}
		if (query.includes("issueTypes")) {
			return JSON.stringify({
				data: { organization: { issueTypes: { nodes: world.orgTypes ?? [] } } },
			});
		}
		if (query.includes("projectV2(number:")) {
			const root = query.includes("organization(login:")
				? "organization"
				: "user";
			const found = root === (world.projectRoot ?? "organization");
			return JSON.stringify({
				data: { [root]: found ? { projectV2: world.project ?? null } : null },
			});
		}
		if (query.includes("issue(number:")) {
			if (variables?.number === CREATED_NUMBER) {
				return JSON.stringify({
					data: { repository: { issue: { id: "I_1" } } },
				});
			}
			const found = world.parentExists ?? true;
			return JSON.stringify({
				data: { repository: { issue: found ? { id: "I_parent" } : null } },
			});
		}
		if (query.includes("addSubIssue")) {
			return JSON.stringify({
				data: { addSubIssue: { subIssue: { id: "I_1" } } },
			});
		}
		if (query.includes("addProjectV2ItemById")) {
			return JSON.stringify({
				data: { addProjectV2ItemById: { item: { id: "PVTI_1" } } },
			});
		}
		if (query.includes("updateProjectV2ItemFieldValue")) {
			return JSON.stringify({
				data: {
					updateProjectV2ItemFieldValue: { projectV2Item: { id: "PVTI_1" } },
				},
			});
		}
		return JSON.stringify({
			data: { updateIssueIssueType: { issue: { id: "I_1" } } },
		});
	};
}

beforeEach(() => {
	vi.mocked(execFileSync).mockReset();
	vi.mocked(execFileSync).mockReturnValue(`${ISSUE_URL}\n`);
	mockRequestPreviewDecision.mockReset();
	runGhGraphqlJson.mockReset();
	readGhTokenScopes.mockReset();
	stageScreenshots.mockClear();
	readGhTokenScopes.mockReturnValue(["repo", "project"]);
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
	process.env.ASSIST_STORE_DIR = mkdtempSync(
		join(tmpdir(), "assist-issue-create-"),
	);
	vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
	vi.restoreAllMocks();
	delete process.env.ASSIST_STORE_DIR;
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
});

const TYPES = [
	{ id: "IT_epic", name: "Epic" },
	{ id: "IT_subtask", name: "Subtask" },
];

function webSession() {
	process.env.ASSIST_SESSION = "1";
	process.env.ASSIST_SESSION_ID = "s1";
}

function typeMutations() {
	return runGhGraphqlJson.mock.calls.filter((call) =>
		String(call[0]).includes("updateIssueIssueType"),
	);
}

function exitThrows() {
	vi.spyOn(process, "exit").mockImplementation((() => {
		throw new Error("process.exit");
	}) as never);
}

describe("createIssue arguments", () => {
	it("requires a body option", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(createIssue({ title: "Test AC" })).rejects.toThrow(
			"process.exit",
		);
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("requires a title and a body", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(createIssue({ body: "Details" })).rejects.toThrow(
			"process.exit",
		);
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("delegates to gh issue create", async () => {
		await createIssue({ title: "Crash on load", body: "Details" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			["issue", "create", "--title", "Crash on load", "--body", "Details"],
			expect.anything(),
		);
	});

	it("passes the target repo through", async () => {
		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
		});

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			expect.arrayContaining(["--repo", "acme/widgets"]),
			expect.anything(),
		);
	});

	it("reads the body from stdin when --body is -", async () => {
		mockReadStdin.mockResolvedValue(Buffer.from("Body from stdin\n"));

		await createIssue({ title: "Crash on load", body: "-" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Body from stdin",
			],
			expect.anything(),
		);
	});

	it("creates an issue with an empty body", async () => {
		await createIssue({ title: "Test AC", body: "" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			["issue", "create", "--title", "Test AC", "--body", ""],
			expect.anything(),
		);
	});

	it("creates an issue with an empty body when stdin is empty", async () => {
		mockReadStdin.mockResolvedValue(Buffer.from("\n"));

		await createIssue({ title: "Test AC", body: "-" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			["issue", "create", "--title", "Test AC", "--body", ""],
			expect.anything(),
		);
	});

	it("previews an empty body in a web session", async () => {
		webSession();
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await createIssue({ title: "Test AC", body: "" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({ title: "Test AC", body: "" }),
		);
		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			["issue", "create", "--title", "Test AC", "--body", ""],
			expect.anything(),
		);
	});

	it("rejects a title referencing claude", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			createIssue({ title: "Crash found by Claude", body: "Details" }),
		).rejects.toThrow("process.exit");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("rejects a body referencing a backlog item", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			createIssue({ title: "Crash on load", body: "Tracked as a706." }),
		).rejects.toThrow("process.exit");
		expect(execFileSync).not.toHaveBeenCalled();
	});
});

describe("createIssue preview", () => {
	it("creates without a preview outside a web session", async () => {
		await createIssue({ title: "Crash on load", body: "Details" });

		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).toHaveBeenCalled();
	});

	it("previews the issue in a web session and creates it on approval", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				sessionId: "s1",
				title: "Crash on load",
				body: "Details",
				kind: "github-issue",
				prNumber: null,
			}),
		);
		expect(execFileSync).toHaveBeenCalled();
	});

	it("references approved screenshots under a Screenshots heading and attaches them", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			screenshots: [
				{ path: "/s/a.png", alt: "a" },
				{ path: "/s/b.png", alt: "b" },
			],
		});

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Details\n\n## Screenshots\n\n![a](/s/a.png)\n\n![b](/s/b.png)",
				"--attach",
				"/s/a.png",
				"--attach",
				"/s/b.png",
			],
			expect.anything(),
		);
	});

	it("leaves the body alone when the reviewer attached nothing", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			expect.arrayContaining(["--body", "Details"]),
			expect.anything(),
		);
	});

	it("creates the issue with the body as edited in the pane", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			body: "Edited details",
			screenshots: [{ path: "/s/a.png", alt: "a" }],
		});

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			expect.arrayContaining([
				"--body",
				"Edited details\n\n## Screenshots\n\n![a](/s/a.png)",
			]),
			expect.anything(),
		);
	});

	it("discards screenshots when the preview is rejected", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			screenshots: [{ path: "/s/a.png", alt: "a" }],
		});

		await expect(
			createIssue({ title: "Crash on load", body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("exits non-zero without creating when the preview is rejected", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			reason: "needs repro steps",
			comments: [{ quote: "Details", note: "list the steps" }],
		});

		await expect(
			createIssue({ title: "Crash on load", body: "Details" }),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("needs repro steps");
		expect(output).toContain("> Details");
		expect(output).toContain("list the steps");
		expect(execFileSync).not.toHaveBeenCalled();
	});
});

describe("createIssue working draft", () => {
	function draftPath(): string {
		return join(
			process.env.ASSIST_STORE_DIR ?? "",
			"github-issues",
			"acme",
			"widgets",
			"new-crash-on-load.md",
		);
	}

	beforeEach(() => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
	});

	it("saves the pane's edits on rejection and names the file", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			reason: "tighten criteria",
			body: "Edited details",
		});

		await expect(
			createIssue({ title: "Crash on load", body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(readFileSync(draftPath(), "utf8")).toBe("Edited details");
		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain(draftPath());
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("keeps the proposed body in the working file when rejected without edits", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		mockRequestPreviewDecision.mockResolvedValue({ decision: "reject" });

		await expect(
			createIssue({ title: "Crash on load", body: "Details" }),
		).rejects.toThrow("process.exit");

		expect(readFileSync(draftPath(), "utf8")).toBe("Details");
	});

	it("removes the working file once the issue is created", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			body: "Edited details",
		});

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(existsSync(draftPath())).toBe(false);
	});
});

describe("createIssue pane-edited body", () => {
	const CREATED_AT = "2026-12-03T04:27:26Z";

	function workingFile(ext: string): string {
		return join(
			process.env.ASSIST_STORE_DIR ?? "",
			"github-issues",
			"acme",
			"widgets",
			`${CREATED_NUMBER}.${ext}`,
		);
	}

	function logged(): string {
		return vi
			.mocked(console.log)
			.mock.calls.map((c) => c.join(" "))
			.join("\n");
	}

	beforeEach(() => {
		webSession();
		vi.mocked(execFileSync).mockImplementation(((
			_command: string,
			args: string[],
		) =>
			args[1] === "view"
				? JSON.stringify({
						title: "Crash on load",
						body: "Edited details\n\n## Acceptance criteria\n\n1. TBC",
						updatedAt: CREATED_AT,
						url: ISSUE_URL,
					})
				: `${ISSUE_URL}\n`) as never);
	});

	it("names the working file holding the body as created", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			body: "Edited details\n\n## Acceptance criteria\n\n1. TBC",
		});

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(readFileSync(workingFile("md"), "utf8")).toBe(
			"Edited details\n\n## Acceptance criteria\n\n1. TBC",
		);
		expect(JSON.parse(readFileSync(workingFile("json"), "utf8"))).toEqual({
			target: "acme/widgets#7",
			updatedAt: CREATED_AT,
		});
		const output = logged();
		expect(output).toContain(ISSUE_URL);
		expect(output).toContain("edited in the preview pane");
		expect(output).toContain(workingFile("md"));
	});

	it("prints only the issue URL when the body was approved unedited", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			body: "Details",
		});

		await createIssue({ title: "Crash on load", body: "Details" });

		expect(vi.mocked(console.log).mock.calls.at(-1)).toEqual([ISSUE_URL]);
		expect(logged()).not.toContain("edited in the preview pane");
		expect(existsSync(workingFile("md"))).toBe(false);
	});
});

describe("createIssue --type", () => {
	it("aborts before creating when the organisation has no such type", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({
				orgTypes: [
					{ id: "IT_epic", name: "Epic" },
					{ id: "IT_bug", name: "Bug" },
				],
			}),
		);

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				type: "Saga",
			}),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("Epic, Bug");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("previews the type right after Repository without posting it in the body", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ orgTypes: [{ id: "IT_epic", name: "Epic" }] }),
		);

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			type: "epic",
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.body).toBe("Details");
		expect(request?.metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{ label: "Type", value: "Epic" },
		]);

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Details",
				"--repo",
				"acme/widgets",
			],
			expect.anything(),
		);
	});

	it("shows no Type row and sets no type when --type is omitted", async () => {
		webSession();
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(graphqlReplies({ orgTypes: TYPES }));

		await createIssue({ title: "Crash on load", body: "Details" });

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.metadata).toBeUndefined();
		expect(request).not.toHaveProperty("issueTypes");
		expect(typeMutations()).toEqual([]);
		expect(execFileSync).toHaveBeenCalled();
	});

	it("fetches the owner's types once when --type is given", async () => {
		webSession();
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(graphqlReplies({ orgTypes: TYPES }));

		await createIssue({
			title: "Crash on load",
			body: "Details",
			type: "Epic",
		});

		expect(
			runGhGraphqlJson.mock.calls.filter((call) =>
				String(call[0]).includes("issueTypes("),
			),
		).toHaveLength(1);
	});

	it("applies the resolved type to the created issue", async () => {
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ orgTypes: [{ id: "IT_epic", name: "Epic" }] }),
		);

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			type: "Epic",
		});

		expect(runGhGraphqlJson).toHaveBeenCalledWith(
			expect.stringContaining("updateIssueIssueType"),
			{ issueId: "I_1", issueTypeId: "IT_epic" },
		);
	});

	it("reports the created issue and the failing step when typing fails", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		const replies = graphqlReplies({
			orgTypes: [{ id: "IT_epic", name: "Epic" }],
		});
		runGhGraphqlJson.mockImplementation((query: string) => {
			if (query.includes("updateIssueIssueType")) throw new Error("HTTP 403");
			return replies(query);
		});

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				type: "Epic",
			}),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain(ISSUE_URL);
		expect(output).toContain("issue type to Epic");
		expect(output).toContain("HTTP 403");
	});
});

describe("createIssue --project", () => {
	function errorText(spy: { mock: { calls: unknown[][] } }): string {
		return spy.mock.calls.map((call) => call.join(" ")).join("\n");
	}

	it("rejects --status without --project before creating", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				status: "Backlog",
			}),
		).rejects.toThrow("process.exit");

		expect(errorText(errorSpy)).toContain("needs --project");
		expect(execFileSync).not.toHaveBeenCalled();
		expect(runGhGraphqlJson).not.toHaveBeenCalled();
	});

	it("aborts before creating when the token has no project scope", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		readGhTokenScopes.mockReturnValue(["repo", "read:org"]);
		runGhGraphqlJson.mockImplementation(graphqlReplies({ project: PROJECT }));

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				project: "1",
			}),
		).rejects.toThrow("process.exit");

		expect(errorText(errorSpy)).toContain(
			"gh auth refresh -h github.com -s project",
		);
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("aborts before creating when the project has no such status", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(graphqlReplies({ project: PROJECT }));

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				project: "1",
				status: "Shipped",
			}),
		).rejects.toThrow("process.exit");

		expect(errorText(errorSpy)).toContain("Backlog, Done");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("aborts before creating when the owner has no such project", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(graphqlReplies({ project: null }));

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				project: "9",
			}),
		).rejects.toThrow("process.exit");

		expect(errorText(errorSpy)).toContain("No project 9 owned by acme");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("resolves a project owned by a user when the owner is not an organisation", async () => {
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ project: PROJECT, projectRoot: "user" }),
		);

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			project: "1",
		});

		expect(runGhGraphqlJson).toHaveBeenCalledWith(
			expect.stringContaining("addProjectV2ItemById"),
			{ projectId: "PVT_1", contentId: "I_1" },
		);
	});

	it("previews the project and status without posting them in the body", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(graphqlReplies({ project: PROJECT }));

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			project: "1",
			status: "backlog",
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.body).toBe("Details");
		expect(request?.metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{ label: "Project", value: "1 (Roadmap)" },
			{ label: "Status", value: "Backlog" },
		]);

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Details",
				"--repo",
				"acme/widgets",
			],
			expect.anything(),
		);
	});

	it("adds the created issue to the project and sets its status", async () => {
		runGhGraphqlJson.mockImplementation(graphqlReplies({ project: PROJECT }));

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			project: "1",
			status: "Backlog",
		});

		expect(runGhGraphqlJson).toHaveBeenCalledWith(
			expect.stringContaining("addProjectV2ItemById"),
			{ projectId: "PVT_1", contentId: "I_1" },
		);
		expect(runGhGraphqlJson).toHaveBeenCalledWith(
			expect.stringContaining("updateProjectV2ItemFieldValue"),
			{
				projectId: "PVT_1",
				itemId: "PVTI_1",
				fieldId: "F_status",
				optionId: "OPT_backlog",
			},
		);
	});

	it("reports the created issue and the failing step when the status mutation fails", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		const replies = graphqlReplies({ project: PROJECT });
		runGhGraphqlJson.mockImplementation((query: string) => {
			if (query.includes("updateProjectV2ItemFieldValue")) {
				throw new Error("HTTP 403");
			}
			return replies(query);
		});

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				project: "1",
				status: "Backlog",
			}),
		).rejects.toThrow("process.exit");

		const output = errorText(errorSpy);
		expect(output).toContain(ISSUE_URL);
		expect(output).toContain("status to Backlog");
		expect(output).toContain("HTTP 403");
	});
});

describe("createIssue --parent", () => {
	function errorText(spy: { mock: { calls: unknown[][] } }): string {
		return spy.mock.calls.map((call) => call.join(" ")).join("\n");
	}

	function expectParentedTo(owner: string, repo: string, number: number): void {
		expect(runGhGraphqlJson).toHaveBeenCalledWith(
			expect.stringContaining("issue(number:"),
			{ owner, repo, number },
		);
		expect(runGhGraphqlJson).toHaveBeenCalledWith(
			expect.stringContaining("addSubIssue"),
			{ issueId: "I_parent", subIssueId: "I_1" },
		);
	}

	beforeEach(() => {
		runGhGraphqlJson.mockImplementation(graphqlReplies());
	});

	it("parents the created issue under owner/repo#number", async () => {
		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			parent: "acme/widgets#12",
		});

		expectParentedTo("acme", "widgets", 12);
	});

	it("parents the created issue under a github.com issue URL", async () => {
		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			parent: "https://github.com/acme/widgets/issues/12",
		});

		expectParentedTo("acme", "widgets", 12);
	});

	it("reads a bare parent number against --repo", async () => {
		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			parent: "12",
		});

		expectParentedTo("acme", "widgets", 12);
	});

	it("reads a bare parent number against the current repo", async () => {
		await createIssue({
			title: "Crash on load",
			body: "Details",
			parent: "12",
		});

		expectParentedTo("acme", "widgets", 12);
	});

	it("accepts a parent in another repository", async () => {
		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			parent: "other/tools#3",
		});

		expectParentedTo("other", "tools", 3);
	});

	it("previews the parent without posting it in the body", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			parent: "other/tools#3",
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.body).toBe("Details");
		expect(request?.metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{
				label: "Parent",
				value: "other/tools#3",
				url: "https://github.com/other/tools/issues/3",
			},
		]);
	});

	it("creates nothing when the reference is not an issue", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				parent: "nonsense",
			}),
		).rejects.toThrow("process.exit");

		expect(errorText(errorSpy)).toContain("Could not read");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("creates nothing when the parent issue does not exist", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ parentExists: false }),
		);

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				parent: "acme/widgets#12",
			}),
		).rejects.toThrow("process.exit");

		expect(errorText(errorSpy)).toContain("No issue acme/widgets#12");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("reports the created issue and the failing step when parenting fails", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		const replies = graphqlReplies();
		runGhGraphqlJson.mockImplementation(
			(query: string, variables?: Record<string, unknown>) => {
				if (query.includes("addSubIssue")) throw new Error("HTTP 403");
				return replies(query, variables);
			},
		);

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				parent: "acme/widgets#12",
			}),
		).rejects.toThrow("process.exit");

		const output = errorText(errorSpy);
		expect(output).toContain(ISSUE_URL);
		expect(output).toContain("sub-issue of acme/widgets#12");
		expect(output).toContain("HTTP 403");
	});
});

describe("createIssue --label", () => {
	it("aborts before creating when the repo has no such label", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ labels: ["bug", "documentation"] }),
		);

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				label: ["regression"],
			}),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("bug, documentation");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("passes the repo's own spelling of each label to gh issue create", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ labels: ["bug", "needs triage"] }),
		);

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			label: ["Bug", "needs-triage"],
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.body).toBe("Details");
		expect(request?.metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{ label: "Labels", value: "bug, needs triage" },
		]);
		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Details",
				"--repo",
				"acme/widgets",
				"--label",
				"bug",
				"--label",
				"needs triage",
			],
			expect.anything(),
		);
	});
});

describe("createIssue --milestone", () => {
	it("aborts before previewing or creating when the repo has no such open milestone", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ milestones: ["v1.0", "v1.1"] }),
		);

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				repo: "acme/widgets",
				milestone: "v2.0",
			}),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("v1.0, v1.1");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("previews the milestone and passes the repo's spelling to gh issue create", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ milestones: ["Sprint 4"] }),
		);

		await createIssue({
			title: "Crash on load",
			body: "Details",
			repo: "acme/widgets",
			milestone: "sprint 4",
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{ label: "Milestone", value: "Sprint 4" },
		]);
		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Details",
				"--repo",
				"acme/widgets",
				"--milestone",
				"Sprint 4",
			],
			expect.anything(),
		);
	});
});

describe("createIssue --assignee", () => {
	it("aborts before previewing or creating when a login can't be assigned", async () => {
		webSession();
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ assignable: ["alice", "alicia"] }),
		);

		await expect(
			createIssue({
				title: "Test AC",
				body: "",
				repo: "acme/widgets",
				assignee: ["alice", "mallory"],
			}),
		).rejects.toThrow("process.exit");

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("mallory can't be assigned in acme/widgets");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("previews the assignees and passes each login to gh", async () => {
		webSession();
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		runGhGraphqlJson.mockImplementation(
			graphqlReplies({ assignable: ["Alice", "alicia", "bob"], viewer: "bob" }),
		);

		await createIssue({
			title: "Test AC",
			body: "",
			repo: "acme/widgets",
			assignee: ["alice", "@me"],
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.metadata).toEqual([
			{ label: "Repository", value: "acme/widgets" },
			{ label: "Assignees", value: "Alice, bob" },
		]);
		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Test AC",
				"--body",
				"",
				"--repo",
				"acme/widgets",
				"--assignee",
				"Alice",
				"--assignee",
				"bob",
			],
			expect.anything(),
		);
	});
});

describe("createIssue --screenshot", () => {
	function screenshotFile(name: string): string {
		const path = join(mkdtempSync(join(tmpdir(), "issue-screenshot-")), name);
		writeFileSync(path, "");
		return path;
	}

	it("pre-stages the screenshots in the preview and attaches what the reviewer kept", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const shot = screenshotFile("crash.png");
		mockRequestPreviewDecision.mockImplementation(
			async (request: { screenshots?: unknown[] }) => ({
				decision: "approve",
				screenshots: request.screenshots,
			}),
		);

		await createIssue({
			title: "Crash on load",
			body: "Details",
			screenshot: [`Crash=${shot}`],
		});

		const request = mockRequestPreviewDecision.mock.calls[0]?.[0];
		expect(request?.body).toBe("Details");
		expect(request?.screenshots).toEqual([
			{ path: "/staged/crash.png", alt: "Crash" },
		]);
		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				"Details\n\n## Screenshots\n\n![Crash](/staged/crash.png)",
				"--attach",
				"/staged/crash.png",
			],
			expect.anything(),
		);
	});

	it("attaches nothing when the reviewer removed the pre-staged screenshot", async () => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await createIssue({
			title: "Crash on load",
			body: "Details",
			screenshot: [`Crash=${screenshotFile("crash.png")}`],
		});

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			["issue", "create", "--title", "Crash on load", "--body", "Details"],
			expect.anything(),
		);
	});

	it("appends and attaches the screenshots directly outside a web session", async () => {
		const shot = screenshotFile("crash.png");

		await createIssue({
			title: "Crash on load",
			body: "Details",
			screenshot: [`Crash=${shot}`],
		});

		expect(stageScreenshots).not.toHaveBeenCalled();
		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"create",
				"--title",
				"Crash on load",
				"--body",
				`Details\n\n## Screenshots\n\n![Crash](${shot})`,
				"--attach",
				shot,
			],
			expect.anything(),
		);
	});

	it.each([
		["a missing file", () => "Crash=missing.png", "file not found"],
		[
			"an extension gh cannot attach",
			() => `Log=${screenshotFile("crash.txt")}`,
			"gh cannot attach .txt",
		],
	])("exits before any preview on %s", async (_, spec, message) => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		exitThrows();

		await expect(
			createIssue({
				title: "Crash on load",
				body: "Details",
				screenshot: [spec()],
			}),
		).rejects.toThrow("process.exit");

		expect(errorSpy.mock.calls[0]?.[0]).toContain(message);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(execFileSync).not.toHaveBeenCalled();
	});
});
