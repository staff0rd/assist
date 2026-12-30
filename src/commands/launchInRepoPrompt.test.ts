import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
	baseDir: "",
	stdin: "",
	store: {},
	targetConfig: {},
}));

vi.mock("../shared/loadConfig", () => ({
	loadConfig: () => ({
		clone: { baseDir: state.baseDir },
		harness: { engine: "claude" },
	}),
}));
vi.mock("../shared/loadConfigFrom", () => ({
	loadMergedRawConfig: vi.fn(() => state.targetConfig),
	loadConfigFrom: () => state.targetConfig,
}));
vi.mock("./backlog/getCurrentOrigin", () => ({
	getCurrentOrigin: () => "github.com/me/target",
}));
vi.mock("./backlog/import/readStdinBuffer", () => ({
	readStdinBuffer: async () => Buffer.from(state.stdin),
}));
vi.mock("../shared/loadJson", () => ({
	loadJson: () => state.store,
	saveJson: (_file: string, data: object) => void (state.store = data),
}));
vi.mock("./sessions/shared/awaitPreviewApproval", () => ({
	awaitPreviewApproval: vi.fn(),
}));
vi.mock("../lib/isAgentHarness", () => ({ isAgentHarness: vi.fn() }));
vi.mock("./sessions/daemon/connectToDaemon", () => ({
	connectToDaemon: async () => ({ destroy: () => {} }),
}));
vi.mock("./sessions/daemon/requestBranchStart", () => ({
	requestBranchStart: vi.fn(),
}));
vi.mock("./sessions/shared/requestSession", () => ({
	requestSession: vi.fn(),
}));

import { isAgentHarness } from "../lib/isAgentHarness";
import { loadMergedRawConfig } from "../shared/loadConfigFrom";
import { registerPrompt } from "./registerPrompt";
import { requestBranchStart } from "./sessions/daemon/requestBranchStart";
import { previewCommandKey } from "./sessions/shared/previewCommandKey";
import { awaitPreviewApproval } from "./sessions/shared/awaitPreviewApproval";
import { requestSession } from "./sessions/shared/requestSession";

const request = vi.mocked(requestSession);
const preview = vi.mocked(awaitPreviewApproval);
let clone: string;
let printed: string[];
let errors: string[];

beforeEach(() => {
	vi.clearAllMocks();
	state.baseDir = mkdtempSync(join(tmpdir(), "launch-prompt-"));
	state.stdin = "/design-definition My Documents\n";
	state.store = {};
	state.targetConfig = {};
	clone = join(state.baseDir, "target");
	mkdirSync(join(clone, ".git"), { recursive: true });
	vi.mocked(isAgentHarness).mockReturnValue(true);
	vi.stubEnv("ASSIST_SESSION", "1");
	vi.stubEnv("ASSIST_SESSION_ID", "s1");
	request.mockResolvedValue("42");
	preview.mockResolvedValue({ decision: "approve" });
	printed = [];
	errors = [];
	vi.spyOn(console, "log").mockImplementation((m) => void printed.push(m));
	vi.spyOn(console, "error").mockImplementation((m) => void errors.push(m));
	process.exitCode = undefined;
});

afterEach(() => {
	rmSync(state.baseDir, { recursive: true, force: true });
	vi.restoreAllMocks();
	vi.unstubAllEnvs();
	process.exitCode = undefined;
});

async function run(...args: string[]): Promise<void> {
	const program = new Command();
	registerPrompt(program);
	await program.parseAsync(["node", "assist", "prompt", ...args]);
}

const handOff = (...args: string[]) => run("--repo", "target", ...args, "-");

function expectRefused(reason: string): void {
	expect(preview).not.toHaveBeenCalled();
	expect(request).not.toHaveBeenCalled();
	expect(errors.join("\n")).toContain(reason);
	expect(process.exitCode).toBe(1);
}

describe("assist prompt --repo", () => {
	it("previews the exact prompt, then starts a prompt session once approved and prints its id", async () => {
		preview.mockImplementation(async () => {
			expect(request).not.toHaveBeenCalled();
			return { decision: "approve" };
		});

		await handOff();

		expect(preview).toHaveBeenCalledWith(
			expect.any(String),
			expect.objectContaining({
				sessionId: "s1",
				kind: "new-session",
				title: "New session",
				body: state.stdin,
				newSession: {
					type: "prompt",
					repo: "target",
					origin: "github.com/me/target",
					yolo: false,
					harness: "claude",
				},
			}),
			expect.anything(),
		);
		expect(request).toHaveBeenCalledExactlyOnceWith({
			type: "create",
			prompt: state.stdin,
			cwd: clone,
			harness: "claude",
			auto: true,
			autopilotFrom: "s1",
			inPlace: false,
			launchedFrom: "s1",
		});
		expect(printed.join("\n")).toContain("Started prompt session 42");
	});

	it.each([true, false])(
		"previews the repo's yolo config and starts with the opposite choice, %s",
		async (yolo) => {
			state.targetConfig = { sessions: { yolo: !yolo } };
			preview.mockResolvedValue({ decision: "approve", newSession: { yolo } });

			await handOff();

			expect(preview.mock.calls[0]?.[1].newSession?.yolo).toBe(!yolo);
			expect(request).toHaveBeenCalledWith(expect.objectContaining({ yolo }));
		},
	);

	it("starts on the picked node, in its clone, with no launcher to keep it local", async () => {
		const startOn = { node: "win", cwd: String.raw`C:\git\target` };
		preview.mockResolvedValue({
			decision: "approve",
			newSession: { yolo: true, startOn },
		});

		await handOff();

		expect(request).toHaveBeenCalledExactlyOnceWith({
			type: "create",
			prompt: state.stdin,
			cwd: startOn.cwd,
			harness: "claude",
			auto: true,
			yolo: true,
			autopilotFrom: "s1",
			inPlace: false,
			node: "win",
		});
		expect(printed.join("\n")).toContain(
			`Started prompt session 42 in ${startOn.cwd} on win`,
		);
	});

	it("names no yolo setting when the approval names none", async () => {
		state.targetConfig = { sessions: { yolo: true } };
		await handOff();
		expect(request.mock.calls[0]?.[0]).not.toHaveProperty("yolo");
	});

	it("sends a prompt opening with a dash unchanged", async () => {
		state.stdin = "- one\n- two";

		await handOff();

		expect(request).toHaveBeenCalledWith(
			expect.objectContaining({ prompt: "- one\n- two" }),
		);
	});

	it("starts nothing when the preview is rejected", async () => {
		preview.mockRejectedValue(new Error("rejected"));

		await handOff();

		expect(request).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
	});

	it("returns approval comments, then --confirmed starts the revised prompt once, on the picked node and harness, without a second preview", async () => {
		const startOn = { node: "win", cwd: String.raw`C:\git\target` };
		preview.mockResolvedValue({
			decision: "approve",
			newSession: { yolo: false, startOn, harness: "codex" },
			comments: [{ quote: "My Documents", note: "say why" }],
		});
		await handOff();
		expect(request).not.toHaveBeenCalled();
		expect(printed.join("\n")).toContain("say why");

		state.stdin = "revised";
		await handOff("--confirmed");
		await handOff("--confirmed");

		expect(preview).toHaveBeenCalledOnce();
		expect(request).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({
				prompt: "revised",
				yolo: false,
				node: "win",
				harness: "codex",
				cwd: startOn.cwd,
			}),
		);
		expect(errors.join("\n")).toContain(
			"only follows an approval with comments",
		);
	});

	it("has an agent outside a web session confirm the prompt in chat first", async () => {
		vi.stubEnv("ASSIST_SESSION", "");

		await handOff();
		expect(request).not.toHaveBeenCalled();
		expect(printed.join("\n")).toContain("re-run with --confirmed");

		await handOff("--confirmed");
		expect(request).toHaveBeenCalledOnce();
		expect(preview).not.toHaveBeenCalled();
	});

	it("refuses an overlong prompt before previewing it", async () => {
		state.stdin = "x".repeat(1001);
		await handOff();
		expectRefused("The prompt is 1001 characters; the limit is 1000");
	});

	it("refuses a missing prompt", async () => {
		await run("--repo", "target");
		expectRefused("--repo needs a prompt");
	});

	it("refuses an unknown harness before previewing", async () => {
		await handOff("--harness", "nope");
		expectRefused('Unknown harness "nope"');
	});

	describe("--branch", () => {
		const resolve = vi.mocked(requestBranchStart);
		const onBranch = (branch: string, ...args: string[]) =>
			handOff("--branch", branch, ...args);
		const previewed = () => preview.mock.calls[0]?.[1];

		beforeEach(() => {
			resolve.mockResolvedValue({ kind: "new" });
			previewCommandKey.value = undefined;
		});

		it("sends the branch with exactly the approved prompt", async () => {
			await onBranch("feat/x");

			expect(resolve).toHaveBeenCalledWith(clone, "feat/x");
			expect(request).toHaveBeenCalledExactlyOnceWith(
				expect.objectContaining({
					cwd: clone,
					branch: "feat/x",
					prompt: state.stdin,
				}),
			);
			expect(printed.join("\n")).toContain("on branch feat/x");
		});

		it("starts on the branch on the picked node, in its clone", async () => {
			const startOn = { node: "win", cwd: String.raw`C:\git\target` };
			preview.mockResolvedValue({
				decision: "approve",
				newSession: { yolo: false, startOn },
			});
			await onBranch("feat/x");

			expect(request).toHaveBeenCalledExactlyOnceWith(
				expect.objectContaining({
					cwd: startOn.cwd,
					node: "win",
					branch: "feat/x",
				}),
			);
			expect(request.mock.calls[0]?.[0]).not.toHaveProperty("launchedFrom");
			expect(printed.join("\n")).toContain("on win on branch feat/x");
		});

		it("previews a new worktree", async () => {
			await onBranch("feat/x");
			expect(previewed()?.body).toBe(state.stdin);
			expect(previewed()?.newSession?.branch).toEqual({
				name: "feat/x",
				start: "new",
			});
		});

		it("previews that a worktree already holds the branch, and its node, without its path", async () => {
			resolve.mockResolvedValue({
				kind: "held",
				path: "/git/t-4",
				node: "mac",
			});
			await onBranch("feat/x");
			expect(previewed()?.newSession?.branch).toEqual({
				name: "feat/x",
				start: "held",
				node: "mac",
			});
			expect(JSON.stringify(previewed())).not.toContain("/git/t-4");
		});

		it("previews what the default branch starts from", async () => {
			resolve.mockResolvedValue({ kind: "default", ref: "origin/main" });
			await onBranch("main");
			expect(previewed()?.newSession?.branch).toEqual({
				name: "main",
				start: "default",
				ref: "origin/main",
			});
		});

		it("refuses with the reason before previewing", async () => {
			resolve.mockRejectedValue(new Error('Unknown branch "nope"'));
			await onBranch("nope");
			expectRefused('Unknown branch "nope"');
		});

		it("refuses an empty branch", async () => {
			await onBranch("");
			expectRefused("--branch needs a branch name");
		});

		it.each([["feat/y"], [undefined]])(
			"does not let an approval with comments for one branch start %s",
			async (other) => {
				preview.mockResolvedValue({
					decision: "approve",
					comments: [{ quote: "My", note: "why" }],
				});
				await onBranch("feat/x");
				await handOff(...(other ? ["--branch", other] : []), "--confirmed");

				expect(request).not.toHaveBeenCalled();
				expect(process.exitCode).toBe(1);
			},
		);

		it("starts the approved branch with --confirmed", async () => {
			preview.mockResolvedValue({
				decision: "approve",
				comments: [{ quote: "My", note: "why" }],
			});
			await onBranch("feat/x");
			await onBranch("feat/x", "--confirmed");

			expect(request).toHaveBeenCalledOnce();
		});

		it("keys the pending preview by branch", async () => {
			const keys: (string | undefined)[] = [];
			preview.mockImplementation(async () => {
				keys.push(previewCommandKey.value);
				previewCommandKey.value = undefined;
				return { decision: "approve" };
			});
			await onBranch("feat/x");
			await onBranch("feat/y");
			await handOff();

			expect(keys).toEqual([`${clone} feat/x`, `${clone} feat/y`, clone]);
		});

		it("tells an agent outside a web session where it starts", async () => {
			vi.stubEnv("ASSIST_SESSION", "");
			await onBranch("feat/x");
			expect(printed.join("\n")).toContain("Starts in a new worktree");
			expect(request).not.toHaveBeenCalled();
		});
	});

	describe("harness and model", () => {
		const promptDefaults = {
			harness: {
				engine: "pi",
				defaults: { prompt: { harness: "codex", model: "gpt-5.5" } },
			},
		};

		it.each([
			[promptDefaults, [], "codex", "gpt-5.5"],
			[promptDefaults, ["--no-model"], "codex", undefined],
			[promptDefaults, ["--model", "o9"], "codex", "o9"],
			[promptDefaults, ["--harness", "claude"], "claude", undefined],
			[{ harness: { engine: "pi" } }, [], "pi", undefined],
		])(
			"with target config %j and flags %j uses %s on %s",
			async (config, flags, harness, model) => {
				state.targetConfig = config;

				await handOff(...flags);

				expect(loadMergedRawConfig).toHaveBeenCalledWith(clone);
				const sent = request.mock.calls[0]?.[0];
				expect(sent?.harness).toBe(harness);
				expect(sent?.model).toBe(model);
				expect(preview.mock.calls[0]?.[1].newSession?.harness).toBe(harness);
			},
		);

		it.each([
			["unchanged", [], "codex", "gpt-5.5"],
			["unchanged", ["--model", "o9"], "codex", "o9"],
			["changed", [], "claude", undefined],
			["changed", ["--model", "o9"], "claude", undefined],
			["changed", ["--harness", "claude", "--model", "opus"], "pi", undefined],
		] as const)(
			"%s, with flags %j, starts %s on %s here and on a linked node",
			async (_, flags, harness, model) => {
				state.targetConfig = promptDefaults;
				const win = { node: "win", cwd: String.raw`C:\git\target` };
				for (const startOn of [undefined, win]) {
					preview.mockResolvedValue({
						decision: "approve",
						newSession: { yolo: false, harness, startOn },
					});
					await handOff(...flags);
					const sent = request.mock.lastCall?.[0];
					expect(sent).toMatchObject({
						harness,
						cwd: startOn?.cwd ?? clone,
						...(startOn && { node: "win" }),
					});
					expect(sent?.model).toBe(model);
				}
			},
		);
	});
});
