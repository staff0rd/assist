import type { Page } from "playwright";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hideCodexSdkConsole } from "../../../sessions/daemon/sdk/codex/hideCodexSdkConsole";
import { runCodexStepAgent } from "./runCodexStepAgent";
import { type ManualStepsInput, runManualStep } from "./runManualStep";

const codex = vi.hoisted(() => ({
	started: vi.fn(),
	options: undefined as { configOverrides: string[] } | undefined,
	thread: undefined as Record<string, unknown> | undefined,
	verdict: { verdict: "fail", note: "No toast appeared" } as
		| Record<string, unknown>
		| undefined,
}));

vi.mock("@openai/codex-sdk", () => ({
	Codex: class {
		constructor(options: { configOverrides: string[] }) {
			codex.options = options;
		}
		startThread(thread: Record<string, unknown>) {
			codex.started();
			codex.thread = thread;
			return {
				runStreamed: async () => ({ events: drive() }),
			};
		}
	},
}));
vi.mock("../../../sessions/daemon/sdk/codex/codexSdkExecutable", () => ({
	codexSdkExecutable: () => "/bin/codex-shim",
}));
vi.mock("../../../sessions/daemon/sdk/codex/hideCodexSdkConsole", () => ({
	hideCodexSdkConsole: vi.fn(),
}));
vi.mock("../../../../shared/buildHarnessCodexArgs", () => ({
	buildHarnessCodexArgs: () => ({ args: [], env: {} }),
}));

function serverUrl(): string {
	const entry = codex.options?.configOverrides.find((o) =>
		o.startsWith("mcp_servers.browser.url="),
	);
	return JSON.parse(entry?.split("=")[1] ?? '""');
}

async function rpc(method: string, params: Record<string, unknown>) {
	const response = await fetch(serverUrl(), {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
	});
	return response.json();
}

async function* drive() {
	const listed = await rpc("tools/list", {});
	expect(listed.result.tools.map((t: { name: string }) => t.name)).toEqual([
		"navigate",
		"snapshot",
		"screenshot",
		"click",
		"fill",
		"press",
		"wait",
		"record_verdict",
	]);
	yield {
		type: "item.started",
		item: { type: "mcp_tool_call", tool: "record_verdict", arguments: {} },
	};
	if (codex.verdict)
		await rpc("tools/call", {
			name: "record_verdict",
			arguments: codex.verdict,
		});
	yield { type: "turn.completed", usage: {} };
}

function makeInput(): ManualStepsInput {
	return {
		url: "http://localhost:6000",
		manualTesting: {
			setup: [],
			steps: [{ action: "Save the form", expect: "A toast shows" }],
		},
		reportDir: "/reports/x",
		abort: new AbortController(),
		errorLog: {} as ManualStepsInput["errorLog"],
	} as ManualStepsInput;
}

describe("runCodexStepAgent", () => {
	const screenshot = vi.fn(async () => Buffer.from(""));
	const page = { screenshot } as unknown as Page;

	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(console, "log").mockImplementation(() => {});
	});

	it("records the verdict and screenshot Codex reports through the browser tools", async () => {
		codex.verdict = { verdict: "fail", note: "No toast appeared" };
		const verdict = await runManualStep(
			page,
			makeInput(),
			0,
			[],
			runCodexStepAgent,
		);
		expect(verdict).toEqual({
			step: 1,
			action: "Save the form",
			expect: "A toast shows",
			verdict: "fail",
			note: "No toast appeared",
			screenshot: expect.stringMatching(/^[\\/]reports[\\/]x[\\/].+\.png$/),
		});
		expect(screenshot).toHaveBeenCalledWith({ path: verdict.screenshot });
	});

	it("approves the browser tools and keeps Codex read-only in the report dir", async () => {
		await runManualStep(page, makeInput(), 0, [], runCodexStepAgent);
		expect(codex.options?.configOverrides).toContain(
			'mcp_servers.browser.default_tools_approval_mode="approve"',
		);
		expect(codex.thread).toMatchObject({
			workingDirectory: "/reports/x",
			sandboxMode: "read-only",
			approvalPolicy: "never",
		});
	});

	it("hides the SDK's console before the thread starts", async () => {
		await runManualStep(page, makeInput(), 0, [], runCodexStepAgent);
		expect(hideCodexSdkConsole).toHaveBeenCalledBefore(codex.started);
	});

	it("records unsure when Codex never calls record_verdict", async () => {
		codex.verdict = undefined;
		const verdict = await runManualStep(
			page,
			makeInput(),
			0,
			[],
			runCodexStepAgent,
		);
		expect(verdict).toMatchObject({
			verdict: "unsure",
			note: "The agent recorded no verdict.",
		});
	});
});
