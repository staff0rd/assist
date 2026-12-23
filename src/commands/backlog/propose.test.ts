import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { and, asc, eq } from "drizzle-orm";
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	type MockInstance,
	vi,
} from "vitest";
import { createTestDb } from "../../shared/db/createTestDb";
import type { Db } from "../../shared/db/Db";
import { comments, items, planPhases, planTasks } from "../../shared/db/schema";
import { loadConfig } from "../../shared/loadConfig";
import { makeAssistConfig } from "../../test/mothers/makeAssistConfig";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";
import { propose } from "./propose";

let orm: Db;
let close: () => Promise<void>;
let claudeCode: boolean;
let ledgerDir: string;

vi.mock("./propose/proposalLedgerPath", () => ({
	proposalLedgerPath: (sessionId: string) =>
		join(ledgerDir, `session-${sessionId}.json`),
}));

const mockRequestPreviewDecision = vi.fn();

vi.mock("../../shared/db/getDb", () => ({
	getDb: () => Promise.resolve(orm),
}));

vi.mock("./shared", () => ({
	getOrigin: () => "test",
}));

vi.mock("./ensureRemoteOrigin", () => ({
	ensureRemoteOrigin: () => true,
}));

vi.mock("../../lib/isClaudeCode", () => ({
	isClaudeCode: () => claudeCode,
}));

vi.mock("../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);

const mockLoadConfig = vi.mocked(loadConfig);

const mockRequestAssistSession = vi.fn();

vi.mock("../sessions/shared/requestAssistSession", () => ({
	requestAssistSession: (...args: unknown[]) =>
		mockRequestAssistSession(...args),
}));

const mockRequestDaemonReply = vi.fn();

vi.mock("../sessions/daemon/requestDaemonReply", () => ({
	requestDaemonReply: (...args: unknown[]) => mockRequestDaemonReply(...args),
}));

vi.mock("../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: (...args: unknown[]) =>
		mockRequestPreviewDecision(...args),
}));

const bug = {
	name: "Preview never opens",
	type: "bug",
	description: "**Repro:**\n\n1. File a bug",
	acceptanceCriteria: ["The pane opens", "Approval creates the item"],
};

const story = {
	name: "Preview backlog items",
	type: "story",
	description: "## Background\n\nItems need a gate.",
	acceptanceCriteria: ["The plan is reviewed"],
	phases: [
		{ name: "Render the plan", tasks: ["Extend the payload", "Render it"] },
		{ name: "Insert the phases", tasks: ["Write every phase"] },
	],
	manualChecks: ["Run /draft end to end"],
};

function writePayload(content: unknown): string {
	const dir = mkdtempSync(join(tmpdir(), "assist-propose-"));
	const file = join(dir, "item.json");
	writeFileSync(file, JSON.stringify(content));
	return file;
}

function allItems() {
	return orm
		.select({ id: items.id, name: items.name, type: items.type })
		.from(items);
}

let logSpy: MockInstance<typeof console.log>;

beforeEach(async () => {
	({ orm, close } = await createTestDb());
	ledgerDir = mkdtempSync(join(tmpdir(), "assist-proposals-"));
	mockLoadConfig.mockReturnValue(makeAssistConfig());
	claudeCode = false;
	process.exitCode = undefined;
	mockRequestPreviewDecision.mockReset();
	mockRequestAssistSession.mockReset();
	mockRequestDaemonReply.mockReset();
	logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
});

afterEach(async () => {
	await close();
	vi.restoreAllMocks();
	process.exitCode = undefined;
	delete process.env.ASSIST_SESSION;
	delete process.env.ASSIST_SESSION_ID;
});

describe("propose outside a web session", () => {
	it("prints the rendered item and creates it", async () => {
		await propose({ json: writePayload(bug) });

		const output = logSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("Preview never opens");
		expect(output).toContain("The pane opens");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();

		const created = await allItems();
		expect(created).toHaveLength(1);
		expect(created[0]).toMatchObject({
			name: "Preview never opens",
			type: "bug",
		});
	});
});

describe("propose by an agent outside a web session", () => {
	beforeEach(() => {
		claudeCode = true;
	});

	it("prints the draft with a re-run instruction and writes nothing", async () => {
		await propose({ json: writePayload(story) });

		const output = logSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("Preview backlog items");
		expect(output).toContain("Render the plan");
		expect(output).toContain("--confirmed");
		expect(output).not.toContain("Added item");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(process.exitCode).toBeUndefined();
		expect(await allItems()).toEqual([]);
	});

	it("creates the item and every phase with --confirmed", async () => {
		await propose({ json: writePayload(story), confirmed: true });

		const [item] = await allItems();
		expect(item.name).toBe("Preview backlog items");
		expect(logSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"Added item",
		);
		expect(
			await orm
				.select({ idx: planPhases.idx, name: planPhases.name })
				.from(planPhases)
				.where(eq(planPhases.itemId, item.id))
				.orderBy(asc(planPhases.idx)),
		).toEqual([
			{ idx: 0, name: "Render the plan" },
			{ idx: 1, name: "Insert the phases" },
		]);
	});
});

describe("propose inside a web session", () => {
	beforeEach(() => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "7";
	});

	it("previews the item as a backlog-item kind before creating it", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({ json: writePayload(bug) });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				sessionId: "7",
				title: "Preview never opens",
				kind: "backlog-item",
				itemType: "bug",
				canStart: true,
				startOrigin: "test",
				prNumber: null,
			}),
		);
		const body = mockRequestPreviewDecision.mock.calls[0][0].body as string;
		expect(body).toContain("**Type:** bug");
		expect(body).toContain("1. File a bug");
		expect(body).toContain("1. The pane opens");
	});

	it("writes the item and the bug's Fix phase on approval", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({ json: writePayload(bug) });

		const [item] = await allItems();
		expect(item.name).toBe("Preview never opens");
		expect(
			await orm
				.select({ idx: planPhases.idx, name: planPhases.name })
				.from(planPhases)
				.where(eq(planPhases.itemId, item.id))
				.orderBy(asc(planPhases.idx)),
		).toEqual([{ idx: 0, name: "Fix" }]);
	});

	it("exits 0 without creating the item when a newer preview supersedes it", async () => {
		mockRequestPreviewDecision.mockResolvedValue("superseded");
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			throw new Error(`process.exit(${code})`);
		}) as never);

		await expect(propose({ json: writePayload(bug) })).rejects.toThrow(
			"process.exit(0)",
		);

		expect(await allItems()).toHaveLength(0);
		expect(logSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"Superseded by a newer preview — no decision; ignore this result.",
		);
	});

	it("starts no run on a plain approval", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({ json: writePayload(bug) });

		expect(await allItems()).toHaveLength(1);
		expect(mockRequestAssistSession).not.toHaveBeenCalled();
	});

	it("starts a backlog run for the new item on Approve + start", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
		});
		mockRequestAssistSession.mockResolvedValue("8");

		await propose({ json: writePayload(bug) });

		const [item] = await allItems();
		expect(mockRequestAssistSession).toHaveBeenCalledWith(
			["backlog", "run", `a${item.id}`],
			process.cwd(),
			undefined,
		);
		expect(logSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			`Started a backlog run session for a${item.id}.`,
		);
	});

	it("starts the run on the node picked beside Approve + start", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
			startOn: { node: "win", cwd: String.raw`C:\git\repo` },
		});
		mockRequestAssistSession.mockResolvedValue("8");

		await propose({ json: writePayload(bug) });

		const [item] = await allItems();
		expect(mockRequestAssistSession).toHaveBeenCalledWith(
			["backlog", "run", `a${item.id}`],
			String.raw`C:\git\repo`,
			{ node: "win" },
		);
	});

	it("starts the run in yolo on Approve + start + yolo", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
			startYolo: true,
		});
		mockRequestAssistSession.mockResolvedValue("8");

		await propose({ json: writePayload(bug) });

		const [item] = await allItems();
		expect(mockRequestAssistSession).toHaveBeenCalledWith(
			["backlog", "run", `a${item.id}`],
			process.cwd(),
			{ yolo: true },
		);
	});

	it("starts the run with yolo off when the approval turns it off", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
			startYolo: false,
		});
		mockRequestAssistSession.mockResolvedValue("8");

		await propose({ json: writePayload(bug) });

		const [item] = await allItems();
		expect(mockRequestAssistSession).toHaveBeenCalledWith(
			["backlog", "run", `a${item.id}`],
			process.cwd(),
			{ yolo: false },
		);
	});

	it("starts the run in yolo on the picked node", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
			startYolo: true,
			startOn: { node: "win", cwd: String.raw`C:\git\repo` },
		});
		mockRequestAssistSession.mockResolvedValue("8");

		await propose({ json: writePayload(bug) });

		const [item] = await allItems();
		expect(mockRequestAssistSession).toHaveBeenCalledWith(
			["backlog", "run", `a${item.id}`],
			String.raw`C:\git\repo`,
			{ node: "win", yolo: true },
		);
	});

	it("keeps the item and warns when the run fails to start", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
		});
		mockRequestAssistSession.mockRejectedValue(new Error("daemon down"));

		await propose({ json: writePayload(bug) });

		expect(await allItems()).toHaveLength(1);
		expect(errorSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"Warning: could not start a backlog run session",
		);
		expect(process.exitCode).toBeUndefined();
	});

	it("renders the plan in the previewed body", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({ json: writePayload(story) });

		const body = mockRequestPreviewDecision.mock.calls[0][0].body as string;
		expect(body).toContain("## Plan");
		expect(body).toContain("### Phase 1: Render the plan");
		expect(body).toContain("- Extend the payload");
		expect(body).toContain("### Phase 2: Insert the phases");
		expect(body).toContain("## Manual checks (raised during Review)");
		expect(body).toContain("- Run /draft end to end");
	});

	it("writes every phase in order on approval", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({ json: writePayload(story) });

		const [item] = await allItems();
		expect(
			await orm
				.select({ idx: planPhases.idx, name: planPhases.name })
				.from(planPhases)
				.where(eq(planPhases.itemId, item.id))
				.orderBy(asc(planPhases.idx)),
		).toEqual([
			{ idx: 0, name: "Render the plan" },
			{ idx: 1, name: "Insert the phases" },
		]);
		const [stored] = await orm
			.select({ manualChecks: items.manualChecks })
			.from(items)
			.where(eq(items.id, item.id));
		expect(stored.manualChecks).toBe(JSON.stringify(["Run /draft end to end"]));
		expect(
			await orm
				.select({
					phaseIdx: planTasks.phaseIdx,
					idx: planTasks.idx,
					task: planTasks.task,
				})
				.from(planTasks)
				.where(eq(planTasks.itemId, item.id))
				.orderBy(asc(planTasks.phaseIdx), asc(planTasks.idx)),
		).toEqual([
			{ phaseIdx: 0, idx: 0, task: "Extend the payload" },
			{ phaseIdx: 0, idx: 1, task: "Render it" },
			{ phaseIdx: 1, idx: 0, task: "Write every phase" },
		]);
	});

	it("uses the payload's phases instead of a bug's default Fix phase", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({
			json: writePayload({
				...bug,
				phases: [{ name: "Patch the guard", tasks: ["Add the check"] }],
			}),
		});

		const [item] = await allItems();
		expect(
			await orm
				.select({ name: planPhases.name })
				.from(planPhases)
				.where(eq(planPhases.itemId, item.id)),
		).toEqual([{ name: "Patch the guard" }]);
	});

	it("exits non-zero without creating the item when the preview is rejected", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.spyOn(process, "exit").mockImplementation((() => {
			throw new Error("process.exit");
		}) as never);
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			reason: "needs repro steps",
			comments: [{ quote: "File a bug", note: "which bug?" }],
		});

		await expect(propose({ json: writePayload(bug) })).rejects.toThrow(
			"process.exit",
		);

		const output = errorSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain("needs repro steps");
		expect(output).toContain("> File a bug");
		expect(output).toContain("which bug?");
		expect(await allItems()).toEqual([]);
	});

	it("refuses --confirmed so the flag cannot bypass the pane", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		claudeCode = true;

		await propose({ json: writePayload(bug), confirmed: true });

		expect(process.exitCode).toBe(1);
		expect(errorSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"preview pane is the gate",
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(await allItems()).toEqual([]);
	});
});

describe("re-propose after the earlier preview was approved", () => {
	type Decision = { decision: "approve"; autostart?: boolean };
	const revised = {
		...bug,
		description: "**Repro:**\n\n1. File a bug\n2. Approve it",
		acceptanceCriteria: ["The pane opens", "Exactly one item is created"],
	};

	function deferDecisions() {
		const resolvers: ((d: Decision) => void)[] = [];
		mockRequestPreviewDecision.mockImplementation(
			() =>
				new Promise<Decision>((resolve) => {
					resolvers.push(resolve);
				}),
		);
		return resolvers;
	}

	async function itemRows() {
		return orm
			.select({
				id: items.id,
				name: items.name,
				description: items.description,
				acceptanceCriteria: items.acceptanceCriteria,
			})
			.from(items);
	}

	beforeEach(() => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "7";
	});

	it("applies the revision to the item its predecessor just created", async () => {
		const resolvers = deferDecisions();

		const first = propose({ json: writePayload(bug) });
		await vi.waitFor(() => expect(resolvers).toHaveLength(1));
		const second = propose({ json: writePayload(revised) });
		await vi.waitFor(() => expect(resolvers).toHaveLength(2));

		resolvers[0]({ decision: "approve" });
		await first;
		resolvers[1]({ decision: "approve" });
		await second;

		const rows = await itemRows();
		expect(rows).toHaveLength(1);
		expect(rows[0].description).toBe(revised.description);
		expect(JSON.parse(rows[0].acceptanceCriteria)).toEqual(
			revised.acceptanceCriteria,
		);
		const output = logSpy.mock.calls.map((c) => c.join(" ")).join("\n");
		expect(output).toContain(`Added item a${rows[0].id}`);
		expect(output).toContain(`Updated item a${rows[0].id} with the revision`);
	});

	it("creates a new item for a propose started just after the previous one was approved and closed", async () => {
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			autostart: true,
		});
		mockRequestAssistSession.mockResolvedValue("8");

		await propose({ json: writePayload(bug) });
		await propose({ json: writePayload(story) });

		expect(mockRequestPreviewDecision.mock.calls[1][0].title).toBe(
			"Preview backlog items",
		);
		const rows = await itemRows();
		expect(rows.map((r) => r.name)).toEqual([
			"Preview never opens",
			"Preview backlog items",
		]);
		expect(mockRequestAssistSession.mock.calls.map((c) => c[0])).toEqual([
			["backlog", "run", `a${rows[0].id}`],
			["backlog", "run", `a${rows[1].id}`],
		]);
	});

	it("leaves an item whose run already started and adds the revision as a new item", async () => {
		const resolvers = deferDecisions();
		mockRequestAssistSession.mockResolvedValue("8");

		const first = propose({ json: writePayload(bug) });
		await vi.waitFor(() => expect(resolvers).toHaveLength(1));
		const second = propose({ json: writePayload(revised) });
		await vi.waitFor(() => expect(resolvers).toHaveLength(2));

		resolvers[0]({ decision: "approve", autostart: true });
		await first;
		resolvers[1]({ decision: "approve", autostart: true });
		await second;

		const rows = await itemRows();
		expect(rows).toHaveLength(2);
		expect(rows[0].description).toBe(bug.description);
		expect(rows[1].description).toBe(revised.description);
		expect(mockRequestAssistSession.mock.calls.map((c) => c[0])).toEqual([
			["backlog", "run", `a${rows[0].id}`],
			["backlog", "run", `a${rows[1].id}`],
		]);
		expect(logSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			`Item a${rows[0].id} was already started from the earlier preview`,
		);
	});

	it("leaves an item already in progress and adds the revision as a new item", async () => {
		const resolvers = deferDecisions();

		const first = propose({ json: writePayload(bug) });
		await vi.waitFor(() => expect(resolvers).toHaveLength(1));
		const second = propose({ json: writePayload(revised) });
		await vi.waitFor(() => expect(resolvers).toHaveLength(2));

		resolvers[0]({ decision: "approve" });
		await first;
		const [created] = await itemRows();
		await orm
			.update(items)
			.set({ status: "in-progress" })
			.where(eq(items.id, created.id));
		resolvers[1]({ decision: "approve" });
		await second;

		const rows = await itemRows();
		expect(rows).toHaveLength(2);
		expect(rows[0].description).toBe(bug.description);
	});

	it("replaces the earlier why comment when revising", async () => {
		const resolvers = deferDecisions();

		const first = propose({
			json: writePayload({ ...bug, summary: "Old why" }),
		});
		await vi.waitFor(() => expect(resolvers).toHaveLength(1));
		const second = propose({
			json: writePayload({ ...revised, summary: "New why" }),
		});
		await vi.waitFor(() => expect(resolvers).toHaveLength(2));

		resolvers[0]({ decision: "approve" });
		await first;
		resolvers[1]({ decision: "approve" });
		await second;

		const [row] = await itemRows();
		expect(
			await orm
				.select({ text: comments.text })
				.from(comments)
				.where(and(eq(comments.itemId, row.id), eq(comments.type, "why"))),
		).toEqual([{ text: "New why" }]);
	});

	it("creates a separate item for a proposal made well after the last one", async () => {
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });
		const now = Date.now();
		const clock = vi.spyOn(Date, "now").mockReturnValue(now);

		await propose({ json: writePayload(bug) });
		clock.mockReturnValue(now + 60_000);
		await propose({ json: writePayload(story) });

		expect(mockRequestPreviewDecision.mock.calls[1][0].title).toBe(
			"Preview backlog items",
		);
		expect(await itemRows()).toHaveLength(2);
	});
});

describe("propose when the proposal ledger cannot be written", () => {
	beforeEach(() => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "7";
		const blocker = join(ledgerDir, "blocker");
		writeFileSync(blocker, "");
		ledgerDir = join(blocker, "proposals");
	});

	it("exits non-zero saying no preview is open", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			throw new Error(`process.exit(${code})`);
		}) as never);

		await expect(propose({ json: writePayload(bug) })).rejects.toThrow(
			"process.exit(1)",
		);

		expect(errorSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"No preview is open",
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(await allItems()).toEqual([]);
	});
});

describe("propose in a Claude SDK session", () => {
	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "7");
		vi.stubEnv("ASSIST_SDK_AGENT", "1");
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			throw new Error(`process.exit(${code})`);
		}) as never);
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("hands the preview to the daemon and exits 0 without creating anything", async () => {
		mockRequestDaemonReply.mockResolvedValue({ accepted: true });

		await expect(propose({ json: writePayload(story) })).rejects.toThrow(
			"process.exit(0)",
		);

		expect(mockRequestDaemonReply).toHaveBeenCalledWith(
			expect.objectContaining({ type: "defer-command", sessionId: "7" }),
			"defer-command-result",
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
		expect(await allItems()).toEqual([]);
		expect(logSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"End your turn now",
		);
	});

	it("creates the item and every phase when the daemon's deferred run is approved", async () => {
		vi.stubEnv("ASSIST_DEFERRED_RUN", "1");
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await propose({ json: writePayload(story) });

		expect(mockRequestDaemonReply).not.toHaveBeenCalled();
		const [item] = await allItems();
		expect(item.name).toBe("Preview backlog items");
		expect(
			await orm
				.select({ name: planPhases.name })
				.from(planPhases)
				.where(eq(planPhases.itemId, item.id))
				.orderBy(asc(planPhases.idx)),
		).toEqual([{ name: "Render the plan" }, { name: "Insert the phases" }]);
		expect(logSpy.mock.calls.map((c) => c.join(" ")).join("\n")).toContain(
			"Added item",
		);
	});
});
