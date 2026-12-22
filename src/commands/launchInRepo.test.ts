import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ baseDir: "", stdin: "" }));

vi.mock("../shared/loadConfig", () => ({
	loadConfig: () => ({ clone: { baseDir: state.baseDir } }),
}));
vi.mock("./backlog/import/readStdinBuffer", () => ({
	readStdinBuffer: async () => Buffer.from(state.stdin),
}));
vi.mock("./sessions/shared/awaitPreviewApproval", () => ({
	awaitPreviewApproval: vi.fn(),
}));
vi.mock("../lib/isAgentHarness", () => ({ isAgentHarness: vi.fn() }));
vi.mock("./sessions/daemon/connectToDaemon", () => ({
	isDaemonRunning: vi.fn(),
}));
vi.mock("./sessions/shared/requestAssistSession", () => ({
	requestAssistSession: vi.fn(),
}));

import { isAgentHarness } from "../lib/isAgentHarness";
import { launchInRepo } from "./launchInRepo";
import { isDaemonRunning } from "./sessions/daemon/connectToDaemon";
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
	clone = join(state.baseDir, "target");
	mkdirSync(join(clone, ".git"), { recursive: true });
	mkdirSync(join(state.baseDir, "not-a-clone"));
	vi.mocked(isDaemonRunning).mockResolvedValue(true);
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

			expect(request).toHaveBeenCalledWith([mode, "--once", "a thing"], clone);
			expect(printed.join("\n")).toContain("session 42");
			expect(printed).toContain("a thing");
			expect(process.exitCode).toBeUndefined();
		},
	);

	it("accepts an absolute path and a ~ path", async () => {
		const tilde = `~/${relative(homedir(), clone)}`;
		for (const repo of [clone, tilde]) {
			await launchInRepo("draft", { repo, description: "a thing" });
			expect(request).toHaveBeenLastCalledWith(expect.anything(), clone);
		}
	});

	it("sends a stdin description unchanged", async () => {
		state.stdin = 'It\'s "quoted"\n\n`code` $HOME\n';

		await launchInRepo("draft", { repo: "target", description: "-" });

		expect(request).toHaveBeenCalledWith(
			["draft", "--once", state.stdin],
			clone,
		);
		expect(printed).toContain(state.stdin);
	});

	it("shields a prompt that opens with a dash from option parsing", async () => {
		state.stdin = "- one\n- two";

		await launchInRepo("bug", { repo: "target", description: "-" });

		expect(request).toHaveBeenCalledWith(
			["bug", "--once", "--", "- one\n- two"],
			clone,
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
		);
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

	it("refuses when no daemon is running", async () => {
		vi.mocked(isDaemonRunning).mockResolvedValue(false);
		await launchInRepo("draft", { repo: "target", description: "a thing" });
		expectRefused("No sessions daemon is running");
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

		it("previews the exact prompt and starts only once it is approved", async () => {
			preview.mockImplementation(async () => {
				expect(request).not.toHaveBeenCalled();
				return { decision: "approve" };
			});

			await launchInRepo("draft", handoff);

			expect(preview).toHaveBeenCalledWith(
				expect.any(String),
				expect.objectContaining({
					sessionId: "s1",
					title: "Start a draft session in target",
					body: "a thing",
				}),
				expect.anything(),
			);
			expect(request).toHaveBeenCalledWith(
				["draft", "--once", "a thing"],
				clone,
			);
		});

		it("starts on approval with comments, passing them to the new session", async () => {
			preview.mockResolvedValue({
				decision: "approve",
				comments: [{ quote: "a thing", note: "say why" }],
			});

			await launchInRepo("draft", handoff);

			expect(preview).toHaveBeenCalledOnce();
			const sent = request.mock.calls[0][0].at(-1);
			expect(sent).toMatch(/^a thing\n/);
			expect(sent).toContain("say why");
			expect(printed).toContain(sent);
		});

		it("refuses --confirmed, which would skip the preview", async () => {
			await launchInRepo("draft", { ...handoff, confirmed: true });

			expectRefused("--confirmed cannot be used in a web session");
			expect(preview).not.toHaveBeenCalled();
		});

		it.each([{ repo: "missing", description: "a thing" }, { repo: "target" }])(
			"opens no preview for %j",
			async (options) => {
				await launchInRepo("draft", options);

				expect(preview).not.toHaveBeenCalled();
				expect(process.exitCode).toBe(1);
			},
		);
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
