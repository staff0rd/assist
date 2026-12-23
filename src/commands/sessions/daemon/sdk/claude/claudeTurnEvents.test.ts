import type { SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SdkSessionEvent } from "../../../../../shared/harnessAdapters/types";
import { createSdkSessionProcess } from "../createSdkSessionProcess";
import { createSdkTurnTracker } from "../createSdkTurnTracker";
import { observeSdkTurns } from "../observeSdkTurns";
import { runDrivenQuery } from "../runDrivenQuery";
import { claudeTurnEvents } from "./claudeTurnEvents";

vi.mock("../../daemonLog", () => ({ daemonLog: vi.fn() }));

function runSdkQuery(
	messages: AsyncIterable<SDKMessage>,
	control: ReturnType<typeof createSdkSessionProcess>,
) {
	return runDrivenQuery(
		claudeTurnEvents(messages, "session 7"),
		"session 7",
		control,
		observeSdkTurns(createSdkTurnTracker("session 7", control, vi.fn())),
		true,
	);
}

function assistant(content: unknown[], parent: string | null = null) {
	return {
		type: "assistant",
		message: { content },
		parent_tool_use_id: parent,
	} as unknown as SDKMessage;
}

function progress(seconds: number, parent: string | null = null) {
	return {
		type: "tool_progress",
		tool_use_id: "toolu_9",
		tool_name: "Bash",
		parent_tool_use_id: parent,
		elapsed_time_seconds: seconds,
	} as unknown as SDKMessage;
}

const result = { type: "result", subtype: "success" } as unknown as SDKMessage;

async function* stream(messages: SDKMessage[]) {
	yield* messages;
}

async function run(messages: AsyncIterable<SDKMessage>) {
	const control = createSdkSessionProcess("7", new AbortController());
	const events: SdkSessionEvent[] = [];
	const exits: number[] = [];
	control.process.sdk?.onEvent((event) => events.push(event));
	control.process.onExit(({ exitCode }) => exits.push(exitCode));
	await runSdkQuery(messages, control);
	return { events, exits };
}

describe("claudeTurnEvents through runDrivenQuery", () => {
	beforeEach(() => vi.clearAllMocks());

	it("moves to running with the current activity, then waiting with it cleared", async () => {
		const { events, exits } = await run(
			stream([
				assistant([
					{ type: "tool_use", name: "Bash", input: { command: "npm test" } },
				]),
				assistant([{ type: "text" }]),
				result,
			]),
		);
		expect(events).toEqual([
			{ kind: "status", status: "running" },
			{ kind: "activity", text: "Working · Bash" },
			{ kind: "activity", text: "Working" },
			{ kind: "activity", text: null },
			{ kind: "status", status: "waiting" },
			{ kind: "pending", texts: [] },
		]);
		expect(exits).toEqual([0]);
	});

	it("emits the top-level tool call's elapsed seconds, resyncing every 10s and clearing with the activity", async () => {
		const { events } = await run(
			stream([
				assistant([
					{ type: "tool_use", name: "Bash", input: { command: "npm i" } },
				]),
				progress(1.4),
				progress(2.2),
				progress(30, "toolu_1"),
				progress(11.6),
				assistant([{ type: "text" }]),
				result,
			]),
		);
		expect(events).toEqual([
			{ kind: "status", status: "running" },
			{ kind: "activity", text: "Working · Bash" },
			{ kind: "elapsed", seconds: 1 },
			{ kind: "elapsed", seconds: 11 },
			{ kind: "activity", text: "Working" },
			{ kind: "elapsed", seconds: null },
			{ kind: "activity", text: null },
			{ kind: "status", status: "waiting" },
			{ kind: "pending", texts: [] },
		]);
	});

	it("emits the prompt suggestion that follows the result", async () => {
		const { events } = await run(
			stream([
				result,
				{
					type: "prompt_suggestion",
					suggestion: "commit this",
				} as unknown as SDKMessage,
			]),
		);
		expect(events).toContainEqual({ kind: "suggestion", text: "commit this" });
	});

	it("reports each init's claude session as the conversation, including the one /clear starts", async () => {
		const init = (session_id: string) =>
			({
				type: "system",
				subtype: "init",
				session_id,
			}) as unknown as SDKMessage;
		const { events } = await run(stream([init("before"), init("after")]));
		expect(events.filter((event) => event.kind === "conversation")).toEqual([
			{ kind: "conversation", id: "before" },
			{ kind: "conversation", id: "after" },
		]);
	});

	it("ignores subagent messages", async () => {
		const { events } = await run(
			stream([assistant([{ type: "tool_use", name: "Read" }], "toolu_1")]),
		);
		expect(events).toEqual([{ kind: "pending", texts: [] }]);
	});

	it("reports the main conversation's model only when it changes", async () => {
		const init = (model: string) =>
			({ type: "system", subtype: "init", model }) as unknown as SDKMessage;
		const reply = (model: string, parent: string | null = null) =>
			({
				type: "assistant",
				message: { content: [], model },
				parent_tool_use_id: parent,
			}) as unknown as SDKMessage;
		const { events } = await run(
			stream([
				init("claude-opus-5-6[1m]"),
				reply("claude-opus-5-6"),
				reply("claude-haiku-5-5", "toolu_1"),
				reply("<synthetic>"),
				init("claude-opus-5-6[1m]"),
				reply("claude-sonnet-5-6"),
				reply("claude-sonnet-5-6"),
			]),
		);
		expect(events.filter((event) => event.kind === "model")).toEqual([
			{ kind: "model", model: "claude-opus-5-6[1m]" },
			{ kind: "model", model: "claude-sonnet-5-6" },
		]);
	});

	it("exits cleanly when a kill aborts the query", async () => {
		const abort = new AbortController();
		const control = createSdkSessionProcess("7", abort);
		const exits: number[] = [];
		control.process.onExit(({ exitCode }) => exits.push(exitCode));
		async function* aborted(): AsyncGenerator<SDKMessage> {
			yield* [];
			abort.abort();
			throw new Error("Operation aborted");
		}
		await runSdkQuery(aborted(), control);
		expect(exits).toEqual([0]);
	});

	it("exits non-zero when the query throws", async () => {
		async function* failing(): AsyncGenerator<SDKMessage> {
			yield* [];
			throw new Error("claude exited");
		}
		const { exits } = await run(failing());
		expect(exits).toEqual([1]);
	});
});
