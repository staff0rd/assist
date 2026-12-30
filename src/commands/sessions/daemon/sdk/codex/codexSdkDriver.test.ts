import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../../test/mothers/makeSession";
import { readCodexRolloutUsage } from "../../../shared/codex/codexRolloutUsage";
import { findCodexRolloutPath } from "../../../shared/codex/findCodexRolloutPath";
import { wireSdkEvents } from "../../wireSdkEvents";
import { createSdkInput } from "../createSdkInput";
import { createSdkSessionProcess } from "../createSdkSessionProcess";
import { setSdkUsageSink } from "../sdkUsageSink";
import { codexSdkDriver } from "./codexSdkDriver";
import { hideCodexSdkConsole } from "./hideCodexSdkConsole";

const codex = vi.hoisted(() => {
	const thread = { id: null as string | null, runStreamed: vi.fn() };
	return {
		thread,
		startThread: vi.fn(() => thread),
		resumeThread: vi.fn((id: string) => {
			thread.id = id;
			return thread;
		}),
	};
});

vi.mock("@openai/codex-sdk", () => ({
	Codex: class {
		startThread = codex.startThread;
		resumeThread = codex.resumeThread;
	},
}));

async function* threadStarted() {
	yield { type: "thread.started", thread_id: "thread-1" };
}
async function* turnCompleted() {
	yield { type: "turn.completed", usage: {} };
}
vi.mock("../../../shared/codex/findCodexRolloutPath", () => ({
	findCodexRolloutPath: vi.fn(),
}));
vi.mock("../../../shared/codex/codexRolloutUsage", () => ({
	readCodexRolloutUsage: vi.fn(),
}));
vi.mock("../../daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("../../prepareCodexLaunch", () => ({ prepareCodexLaunch: vi.fn() }));
vi.mock("./hideCodexSdkConsole", () => ({ hideCodexSdkConsole: vi.fn() }));
vi.mock("./awaitCodexResume", () => ({ awaitCodexResume: vi.fn() }));
vi.mock("./codexSdkOptions", () => ({
	codexSdkOptions: () => ({
		codex: {},
		thread: { sandboxMode: "workspace-write" },
	}),
}));

async function drain(query: { events: AsyncIterable<unknown> }) {
	const seen = [];
	for await (const event of query.events) seen.push(event);
	return seen;
}

function start(resumeId?: string) {
	const abort = new AbortController();
	const control = createSdkSessionProcess("3", abort);
	const input = createSdkInput();
	const query = codexSdkDriver.start({
		opts: { sessionId: "3", cwd: "/repo", resumeId },
		label: "session 3",
		abort,
		control,
		input: input.messages,
		childEnv: (base) => base as Record<string, string>,
	});
	return { query, input, control };
}

describe("codexSdkDriver", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		codex.thread.id = null;
	});

	it("continues the bound Codex conversation with resumeThread", () => {
		start("thread-9");
		expect(codex.resumeThread).toHaveBeenCalledWith("thread-9", {
			sandboxMode: "workspace-write",
		});
		expect(codex.startThread).not.toHaveBeenCalled();
	});

	it("starts a fresh thread when the session has no bound conversation", () => {
		start();
		expect(codex.startThread).toHaveBeenCalled();
		expect(codex.resumeThread).not.toHaveBeenCalled();
	});

	it.each([
		["new", undefined, codex.startThread],
		["resumed", "thread-9", codex.resumeThread],
	])("hides the SDK's console before a %s thread", (_, resumeId, open) => {
		start(resumeId);
		expect(hideCodexSdkConsole).toHaveBeenCalledBefore(open);
	});

	it("reports the thread id as the conversation when the thread starts", async () => {
		codex.thread.runStreamed.mockResolvedValue({ events: threadStarted() });
		const { query, input } = start();
		input.push("hi");
		input.close();
		const seen = [];
		for await (const event of query.events) seen.push(event);
		expect(seen).toContainEqual({ kind: "conversation", id: "thread-1" });
	});

	it("starts a new thread on /clear without sending it as a prompt", async () => {
		const fresh = { id: null, runStreamed: vi.fn() };
		fresh.runStreamed.mockResolvedValue({ events: threadStarted() });
		const { query, input } = start("thread-9");
		codex.startThread.mockReturnValueOnce(fresh);
		input.push("/clear");
		input.push("hi");
		input.close();
		const seen = await drain(query);
		expect(codex.startThread).toHaveBeenCalledWith({
			sandboxMode: "workspace-write",
		});
		expect(codex.thread.runStreamed).not.toHaveBeenCalled();
		expect(fresh.runStreamed).toHaveBeenCalledTimes(1);
		expect(fresh.runStreamed.mock.calls[0][0]).toBe("hi");
		expect(seen).toContainEqual({ kind: "conversation", id: "thread-1" });
	});

	it("settles the /clear turn back to waiting", async () => {
		const { query, input } = start();
		input.push("/clear");
		input.close();
		expect(await drain(query)).toEqual([
			{ kind: "status", status: "running" },
			{ kind: "status", status: "waiting" },
		]);
		expect(codex.thread.runStreamed).not.toHaveBeenCalled();
	});
});

describe("codexSdkDriver reported model", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		setSdkUsageSink({ limits: vi.fn(), usage: vi.fn(), session: vi.fn() });
		vi.mocked(findCodexRolloutPath).mockResolvedValue("/r/rollout.jsonl");
		vi.mocked(readCodexRolloutUsage).mockResolvedValue({ responses: [] });
		codex.thread.runStreamed.mockImplementation(async () => ({
			events: turnCompleted(),
		}));
	});

	async function completeTurns(count: number) {
		const { query, input, control } = start("thread-9");
		const session = makeSession({
			id: "3",
			status: "running",
			model: "gpt-6-sol",
			reportedModel: "gpt-earlier",
			pty: control.process,
		});
		const notify = vi.fn();
		wireSdkEvents(session, vi.fn(), notify);
		for (let turn = 0; turn < count; turn++) input.push("hi");
		input.close();
		await drain(query);
		await vi.waitFor(() =>
			expect(findCodexRolloutPath).toHaveBeenCalledTimes(count),
		);
		await new Promise((resolve) => setImmediate(resolve));
		return { session, notify };
	}

	it("updates the session once when completed turns record the same model", async () => {
		vi.mocked(readCodexRolloutUsage).mockResolvedValue({
			responses: [],
			model: "gpt-6.1-sol",
		});
		const { session, notify } = await completeTurns(2);
		expect(session.reportedModel).toBe("gpt-6.1-sol");
		expect(session.model).toBe("gpt-6-sol");
		expect(notify).toHaveBeenCalledTimes(1);
	});

	it("keeps the session's model when the rollout is missing", async () => {
		vi.mocked(findCodexRolloutPath).mockResolvedValue(null);
		const { session } = await completeTurns(1);
		expect(session.reportedModel).toBe("gpt-earlier");
	});

	it("keeps the session's model when the rollout names none", async () => {
		const { session } = await completeTurns(1);
		expect(session.reportedModel).toBe("gpt-earlier");
	});
});
