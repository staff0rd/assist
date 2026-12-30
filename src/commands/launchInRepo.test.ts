import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
	baseDir: "",
	stdin: "",
	store: {},
	targetYolo: false,
	targetNode: undefined as string | undefined,
	targetHarness: {} as object,
}));

vi.mock("../shared/loadConfig", () => ({
	loadConfig: () => ({ clone: { baseDir: state.baseDir } }),
}));
vi.mock("../shared/loadConfigFrom", () => ({
	loadMergedRawConfig: () => ({ harness: state.targetHarness }),
	loadConfigFrom: () => ({
		sessions: { yolo: state.targetYolo, node: state.targetNode },
	}),
}));
vi.mock("./backlog/getCurrentOrigin", () => ({
	getCurrentOrigin: (cwd: string) => `origin of ${cwd}`,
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
	connectToDaemon: vi.fn(),
}));
vi.mock("./sessions/shared/requestAssistSession", () => ({
	requestAssistSession: vi.fn(),
}));

import { isAgentHarness } from "../lib/isAgentHarness";
import { launchInRepo } from "./launchInRepo";
import { connectToDaemon } from "./sessions/daemon/connectToDaemon";
import { DaemonAccessDeniedError } from "./sessions/daemon/DaemonAccessDeniedError";
import { awaitPreviewApproval } from "./sessions/shared/awaitPreviewApproval";
import { requestAssistSession } from "./sessions/shared/requestAssistSession";

const request = vi.mocked(requestAssistSession);
const preview = vi.mocked(awaitPreviewApproval);
let clone: string;
let printed: string[];
let errors: string[];

beforeEach(() => {
	vi.clearAllMocks();
	state.baseDir = mkdtempSync(join(tmpdir(), "launch-in-repo-"));
	state.stdin = "";
	state.store = {};
	state.targetYolo = false;
	state.targetNode = undefined;
	state.targetHarness = {};
	clone = join(state.baseDir, "target");
	mkdirSync(join(clone, ".git"), { recursive: true });
	mkdirSync(join(state.baseDir, "not-a-clone"));
	vi.mocked(connectToDaemon).mockResolvedValue({ destroy: vi.fn() } as never);
	vi.mocked(isAgentHarness).mockReturnValue(false);
	vi.stubEnv("ASSIST_SESSION", "");
	vi.stubEnv("ASSIST_SESSION_ID", "");
	request.mockResolvedValue("42");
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

function expectRefused(reason: string): void {
	expect(request).not.toHaveBeenCalled();
	expect(errors.join("\n")).toContain(reason);
	expect(process.exitCode).toBe(1);
}

describe("launchInRepo", () => {
	it.each(["draft", "bug"] as const)(
		"starts a --once %s session in the clone and prints its id and prompt",
		async (mode) => {
			await launchInRepo(mode, { repo: "target", description: "a thing" });

			expect(request).toHaveBeenCalledWith(
				[mode, "--once", "a thing"],
				clone,
				expect.anything(),
			);
			expect(printed.join("\n")).toContain("session 42");
			expect(printed).toContain("a thing");
			expect(process.exitCode).toBeUndefined();
		},
	);

	it("accepts an absolute path and a ~ path", async () => {
		const tilde = `~/${relative(homedir(), clone)}`;
		for (const repo of [clone, tilde]) {
			await launchInRepo("draft", { repo, description: "a thing" });
			expect(request).toHaveBeenLastCalledWith(
				expect.anything(),
				clone,
				expect.anything(),
			);
		}
	});

	it("sends a stdin description unchanged", async () => {
		state.stdin = 'It\'s "quoted"\n\n`code` $HOME\n';

		await launchInRepo("draft", { repo: "target", description: "-" });

		expect(request).toHaveBeenCalledWith(
			["draft", "--once", state.stdin],
			clone,
			expect.anything(),
		);
		expect(printed).toContain(state.stdin);
	});

	it("shields a prompt that opens with a dash from option parsing", async () => {
		state.stdin = "- one\n- two";

		await launchInRepo("bug", { repo: "target", description: "-" });

		expect(request).toHaveBeenCalledWith(
			["bug", "--once", "--", "- one\n- two"],
			clone,
			expect.anything(),
		);
	});

	it.each([
		[{ harness: "pi", model: "opus" }, ["--harness", "pi", "--model", "opus"]],
		[{ model: false as const }, ["--no-model"]],
	])("forwards %j", async (flags, args) => {
		await launchInRepo("draft", {
			repo: "target",
			description: "a thing",
			...flags,
		});

		expect(request).toHaveBeenCalledWith(
			["draft", "--once", ...args, "a thing"],
			clone,
			expect.anything(),
		);
	});

	it("refuses an unknown harness", async () => {
		await launchInRepo("draft", {
			repo: "target",
			description: "a thing",
			harness: "nope",
		});
		expectRefused('Unknown harness "nope"');
	});

	it.each(["missing", "not-a-clone", ""])(
		"refuses the unknown repo %j",
		async (repo) => {
			await launchInRepo("draft", { repo, description: "a thing" });

			expectRefused(`Unknown repo "${repo}"`);
			expect(errors.join("\n")).toContain(state.baseDir);
		},
	);

	it("refuses a missing description", async () => {
		await launchInRepo("draft", { repo: "target" });
		expectRefused("--repo needs a description");
	});

	it("refuses an empty stdin description", async () => {
		state.stdin = "\n";
		await launchInRepo("draft", { repo: "target", description: "-" });
		expectRefused("No description was provided on stdin");
	});

	it.each(["draft", "bug"] as const)(
		"refuses a %s prompt one character over the limit",
		async (mode) => {
			vi.mocked(isAgentHarness).mockReturnValue(true);
			state.stdin = "x".repeat(1001);

			await launchInRepo(mode, { repo: "target", description: "-" });

			expectRefused("The prompt is 1001 characters; the limit is 1000. Cut it");
			expect(printed).toEqual([]);
		},
	);

	it("refuses when no daemon is running", async () => {
		vi.mocked(connectToDaemon).mockRejectedValue(new Error("ENOENT"));
		await launchInRepo("draft", { repo: "target", description: "a thing" });
		expectRefused("No sessions daemon is running");
	});

	it("reports a denied connection instead of a missing daemon", async () => {
		vi.mocked(connectToDaemon).mockRejectedValue(
			new DaemonAccessDeniedError("EPERM", undefined),
		);
		await launchInRepo("bug", { repo: "target", description: "a thing" });
		expectRefused("Access to the running sessions daemon was denied (EPERM)");
	});

	it("exits non-zero with the daemon's reason when it rejects the create", async () => {
		request.mockRejectedValue(new Error("draining"));

		await launchInRepo("draft", { repo: "target", description: "a thing" });

		expect(errors.join("\n")).toContain("draining");
		expect(process.exitCode).toBe(1);
		expect(printed).toEqual([]);
	});

	describe("in a web session", () => {
		const handoff = { repo: "target", description: "a thing" };

		beforeEach(() => {
			vi.stubEnv("ASSIST_SESSION", "1");
			vi.stubEnv("ASSIST_SESSION_ID", "s1");
		});

		it.each(["draft", "bug"] as const)(
			"previews the exact %s prompt and starts only once it is approved",
			async (mode) => {
				preview.mockImplementation(async () => {
					expect(request).not.toHaveBeenCalled();
					return { decision: "approve" };
				});

				await launchInRepo(mode, handoff);

				expect(preview).toHaveBeenCalledWith(
					expect.any(String),
					expect.objectContaining({
						sessionId: "s1",
						kind: "new-session",
						title: "New session",
						body: "a thing",
						newSession: {
							type: mode,
							repo: "target",
							origin: `origin of ${clone}`,
							yolo: false,
							harness: "claude",
						},
					}),
					expect.anything(),
				);
				expect(request).toHaveBeenCalledWith(
					[mode, "--once", "a thing"],
					clone,
					expect.anything(),
				);
			},
		);

		it.each([
			["draft", { yolo: false, autoStart: true }],
			["bug", { yolo: true, autoStart: false }],
		] as const)(
			"starts the %s session with the approved settings %j",
			async (mode, newSession) => {
				state.targetYolo = !newSession.yolo;
				preview.mockResolvedValue({ decision: "approve", newSession });

				await launchInRepo(mode, handoff);

				expect(preview.mock.calls[0]?.[1].newSession?.yolo).toBe(
					state.targetYolo,
				);
				expect(request).toHaveBeenCalledWith(expect.anything(), clone, {
					yolo: newSession.yolo,
					autoApprove: newSession.autoStart,
				});
			},
		);

		it.each(["draft", "bug"] as const)(
			"starts the %s session on the picked node, in its clone",
			async (mode) => {
				const startOn = { node: "win", cwd: String.raw`C:\git\target` };
				preview.mockResolvedValue({
					decision: "approve",
					newSession: { yolo: true, autoStart: true, startOn },
				});

				await launchInRepo(mode, handoff);

				expect(request).toHaveBeenCalledWith(
					[mode, "--once", "a thing"],
					startOn.cwd,
					{ yolo: true, autoApprove: true, node: "win" },
				);
				expect(printed.join("\n")).toContain(
					`session 42 in ${startOn.cwd} on win`,
				);
			},
		);

		describe.each(["draft", "bug"] as const)("the %s harness", (mode) => {
			const win = { node: "win", cwd: String.raw`C:\git\target` };

			beforeEach(() => {
				state.targetHarness = {
					engine: "pi",
					defaults: { [mode]: { harness: "codex", model: "gpt-5.5" } },
				};
			});

			it.each([
				[{}, "codex"],
				[{ harness: "claude" }, "claude"],
			])("previews with flags %j on %s", async (flags, harness) => {
				preview.mockResolvedValue({ decision: "approve" });
				await launchInRepo(mode, { ...handoff, ...flags });
				expect(preview.mock.calls[0]?.[1].newSession?.harness).toBe(harness);
			});

			it.each([
				["unchanged", {}, "codex", ["--model", "gpt-5.5"]],
				["unchanged", { model: "o9" }, "codex", ["--model", "o9"]],
				["unchanged", { model: false as const }, "codex", ["--no-model"]],
				["changed", {}, "claude", ["--no-model"]],
				["changed", { model: "o9" }, "claude", ["--no-model"]],
				[
					"changed to the repo's default",
					{ harness: "claude", model: "opus" },
					"codex",
					["--model", "gpt-5.5"],
				],
			] as const)(
				"%s, with flags %j, starts %s with %j here and on a linked node",
				async (_, flags, harness, model) => {
					for (const startOn of [undefined, win]) {
						preview.mockResolvedValue({
							decision: "approve",
							newSession: { yolo: false, harness, startOn },
						});
						await launchInRepo(mode, { ...handoff, ...flags });
						expect(request).toHaveBeenLastCalledWith(
							[mode, "--once", "--harness", harness, ...model, "a thing"],
							startOn?.cwd ?? clone,
							expect.objectContaining({ node: startOn?.node }),
						);
					}
				},
			);

			it.each([
				["claude", ["--no-model"]],
				["codex", ["--model", "gpt-5.5"]],
			] as const)(
				"approved with comments as %s, starts on it with %j once confirmed",
				async (harness, model) => {
					preview.mockResolvedValue({
						decision: "approve",
						newSession: { yolo: false, harness, startOn: win },
						comments: [{ quote: "a thing", note: "say why" }],
					});
					await launchInRepo(mode, handoff);
					expect(request).not.toHaveBeenCalled();

					await launchInRepo(mode, { ...handoff, confirmed: true });

					expect(request).toHaveBeenCalledExactlyOnceWith(
						[mode, "--once", "--harness", harness, ...model, "a thing"],
						win.cwd,
						expect.objectContaining({ node: "win" }),
					);
				},
			);
		});

		it("previews the node the repo is pinned to", async () => {
			state.targetNode = "mac";
			preview.mockResolvedValue({ decision: "approve" });

			await launchInRepo("draft", handoff);

			expect(preview.mock.calls[0]?.[1].newSession?.pin).toBe("mac");
		});

		it("leaves the settings to the repo config when the approval names none", async () => {
			preview.mockResolvedValue({ decision: "approve" });

			await launchInRepo("draft", handoff);

			expect(request).toHaveBeenCalledWith(expect.anything(), clone, {
				yolo: undefined,
				autoApprove: undefined,
			});
		});

		describe("approved with comments", () => {
			const startOn = { node: "win", cwd: String.raw`C:\git\target` };
			const revised = {
				repo: "target",
				description: "a thing, because",
				confirmed: true,
			};

			beforeEach(async () => {
				preview.mockResolvedValue({
					decision: "approve",
					newSession: { yolo: false, autoStart: true, startOn },
					comments: [{ quote: "a thing", note: "say why" }],
				});
				await launchInRepo("draft", handoff);
			});

			it("returns the comments to the agent, then sends only the revised prompt without a second preview", async () => {
				expect(request).not.toHaveBeenCalled();
				expect(printed.join("\n")).toContain("say why");
				expect(process.exitCode).toBeUndefined();

				await launchInRepo("draft", revised);

				expect(preview).toHaveBeenCalledOnce();
				expect(request).toHaveBeenCalledExactlyOnceWith(
					["draft", "--once", "a thing, because"],
					startOn.cwd,
					expect.anything(),
				);
			});

			it("starts nothing when the picked node has since gone offline", async () => {
				request.mockRejectedValue(new Error("win unavailable: disconnected"));

				await launchInRepo("draft", revised);

				expect(request).toHaveBeenCalledOnce();
				expect(errors.join("\n")).toContain(
					"No draft session started: win unavailable: disconnected",
				);
				expect(process.exitCode).toBe(1);
			});

			it("starts on the node and with the settings chosen at approval", async () => {
				state.targetYolo = true;

				await launchInRepo("draft", revised);

				expect(request).toHaveBeenCalledExactlyOnceWith(
					expect.anything(),
					startOn.cwd,
					{ yolo: false, autoApprove: true, node: "win" },
				);
			});

			it("keeps the approval when the revised prompt is refused as too long", async () => {
				await launchInRepo("draft", {
					...revised,
					description: "x".repeat(1001),
				});
				expectRefused("the limit is 1000");

				await launchInRepo("draft", revised);

				expect(request).toHaveBeenCalledOnce();
			});

			it("covers one start only", async () => {
				await launchInRepo("draft", revised);
				request.mockClear();

				await launchInRepo("draft", revised);

				expectRefused("only follows an approval with comments");
			});

			it("does not cover a different session type", async () => {
				await launchInRepo("bug", revised);

				expectRefused("only follows an approval with comments");
			});

			it("expires", async () => {
				vi.spyOn(Date, "now").mockReturnValue(Date.now() + 2 * 60 * 60 * 1000);

				await launchInRepo("draft", revised);

				expectRefused("only follows an approval with comments");
			});
		});

		it.each(["draft", "bug"] as const)(
			"previews and starts a %s prompt exactly at the limit",
			async (mode) => {
				preview.mockResolvedValue({ decision: "approve" });
				const description = "x".repeat(1000);

				await launchInRepo(mode, { repo: "target", description });

				expect(preview).toHaveBeenCalledOnce();
				expect(request).toHaveBeenCalledWith(
					[mode, "--once", description],
					clone,
					expect.anything(),
				);
			},
		);

		it("refuses --confirmed when nothing was approved", async () => {
			await launchInRepo("draft", { ...handoff, confirmed: true });

			expectRefused("only follows an approval with comments");
			expect(preview).not.toHaveBeenCalled();
		});

		it.each([
			{ repo: "missing", description: "a thing" },
			{ repo: "target" },
			{ repo: "target", description: "x".repeat(1001) },
		])("opens no preview for %j", async (options) => {
			await launchInRepo("draft", options);

			expect(preview).not.toHaveBeenCalled();
			expect(process.exitCode).toBe(1);
		});
	});

	it("has an agent outside a web session confirm the prompt in chat first", async () => {
		vi.mocked(isAgentHarness).mockReturnValue(true);
		const handoff = { repo: "target", description: "a thing" };

		await launchInRepo("bug", handoff);
		expect(request).not.toHaveBeenCalled();
		expect(printed.join("\n")).toContain("re-run with --confirmed");

		await launchInRepo("bug", { ...handoff, confirmed: true });
		expect(request).toHaveBeenCalledOnce();
	});
});
