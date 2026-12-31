import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockReply = vi.fn();
vi.mock("../daemon/requestDaemonReply", () => ({
	requestDaemonReply: (...args: unknown[]) => mockReply(...args),
}));

import { capturedStdin } from "./capturedStdin";
import { deferToDaemon } from "./deferToDaemon";

describe("deferToDaemon", () => {
	let logged: string[];

	beforeEach(() => {
		mockReply.mockReset();
		logged = [];
		vi.spyOn(console, "log").mockImplementation((message: string) => {
			logged.push(message);
		});
		vi.stubEnv("ASSIST_SESSION_ID", "7");
		vi.stubEnv("ASSIST_SDK_AGENT", "1");
		vi.stubEnv("ASSIST_DEFERRED_RUN", "");
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("hands the command to the daemon and tells the agent to end its turn", async () => {
		mockReply.mockResolvedValue({ accepted: true });

		expect(await deferToDaemon("Plan", "# Plan")).toBe(true);

		expect(mockReply).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "defer-command",
				sessionId: "7",
				argv: process.argv.slice(2),
				stdin: "# Plan",
				cwd: process.cwd(),
			}),
			"defer-command-result",
		);
		expect(logged.join("\n")).toContain("End your turn now");
		expect(logged.join("\n")).not.toContain("replaces");
	});

	it("names the opened preview by its title and the daemon's reference", async () => {
		mockReply.mockResolvedValue({ accepted: true, ref: "p1a2b" });

		await deferToDaemon("Plan");

		expect(mockReply.mock.calls[0][0]).toMatchObject({ title: "Plan" });
		expect(logged).toEqual([
			expect.stringContaining('The preview "Plan" (ref p1a2b) is open'),
		]);
	});

	it("names the approved preview a refused re-run would repeat", async () => {
		mockReply.mockResolvedValue({
			accepted: false,
			runningCommand: "github issue create",
			runningPreview: '"Create 9 GitHub issues" (ref p1a2b)',
		});
		const error = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.spyOn(process, "exit").mockImplementation((code) => {
			throw new Error(`exit ${code}`);
		});

		await expect(deferToDaemon("Plan")).rejects.toThrow("exit 1");
		expect(error).toHaveBeenCalledWith(
			expect.stringContaining(
				'`assist github issue create` for the preview "Create 9 GitHub issues" (ref p1a2b) was approved and is still running',
			),
		);
	});

	it("names the pending preview the command replaced", async () => {
		mockReply.mockResolvedValue({ accepted: true, replacedPreview: "Plan A" });

		expect(await deferToDaemon("Plan")).toBe(true);

		expect(logged).toEqual([
			'This replaces the pending preview "Plan A", which is now closed without a decision.',
			expect.stringContaining("End your turn now"),
		]);
	});

	it("forwards the stdin the command already read", async () => {
		mockReply.mockResolvedValue({ accepted: true });
		capturedStdin.text = '{"questions":[]}';

		await deferToDaemon("Plan");

		expect(mockReply).toHaveBeenCalledWith(
			expect.objectContaining({ stdin: '{"questions":[]}' }),
			"defer-command-result",
		);
		capturedStdin.text = undefined;
	});

	it("keeps the blocking path when the daemon declines", async () => {
		mockReply.mockResolvedValue({ accepted: false });

		expect(await deferToDaemon("Plan")).toBe(false);
		expect(logged).toEqual([]);
	});

	it("exits non-zero when another preview is already pending", async () => {
		mockReply.mockResolvedValue({
			accepted: false,
			pendingPreview: "prs wontfix 11",
		});
		const errors: string[] = [];
		vi.spyOn(console, "error").mockImplementation((message: string) => {
			errors.push(message);
		});
		vi.spyOn(process, "exit").mockImplementation((code) => {
			throw new Error(`exit ${code}`);
		});

		await expect(deferToDaemon("Plan")).rejects.toThrow("exit 1");
		expect(errors.join("\n")).toContain(
			"a preview is already pending in the session's web preview pane (prs wontfix 11)",
		);
		expect(logged).toEqual([]);
	});

	it("keeps the blocking path when the daemon is unreachable", async () => {
		mockReply.mockResolvedValue(undefined);

		expect(await deferToDaemon("Plan")).toBe(false);
	});

	it("does not ask the daemon outside an assist session", async () => {
		vi.stubEnv("ASSIST_SDK_AGENT", "");
		vi.stubEnv("ASSIST_SESSION", "");
		vi.stubEnv("CODEX_THREAD_ID", undefined);
		vi.stubEnv("CODEX_TOOL_CALL_ID", undefined);
		vi.stubEnv("CLAUDECODE", "1");

		expect(await deferToDaemon("Plan")).toBe(false);
		expect(mockReply).not.toHaveBeenCalled();
	});

	it("hands a daemon-hosted Codex session's command to the daemon", async () => {
		vi.stubEnv("ASSIST_SDK_AGENT", "");
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("CODEX_THREAD_ID", "thread-1");
		vi.stubEnv("CLAUDECODE", undefined);
		mockReply.mockResolvedValue({ accepted: true });

		expect(await deferToDaemon("Plan", "{}")).toBe(true);
		expect(mockReply).toHaveBeenCalledWith(
			expect.objectContaining({ type: "defer-command", sessionId: "7" }),
			"defer-command-result",
		);
		expect(logged.join("\n")).toContain("End your turn now");
	});

	it("hands a daemon-hosted Claude terminal session's command to the daemon", async () => {
		vi.stubEnv("ASSIST_SDK_AGENT", "");
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("CODEX_THREAD_ID", undefined);
		vi.stubEnv("CODEX_TOOL_CALL_ID", undefined);
		vi.stubEnv("CLAUDECODE", "1");
		mockReply.mockResolvedValue({ accepted: true });

		expect(await deferToDaemon("Plan")).toBe(true);
		expect(mockReply).toHaveBeenCalledWith(
			expect.objectContaining({ type: "defer-command", sessionId: "7" }),
			"defer-command-result",
		);
		expect(logged.join("\n")).toContain("End your turn now");
	});

	it("does not ask the daemon for a Codex run outside an assist session", async () => {
		vi.stubEnv("ASSIST_SDK_AGENT", "");
		vi.stubEnv("ASSIST_SESSION", "");
		vi.stubEnv("CODEX_THREAD_ID", "thread-1");

		expect(await deferToDaemon("Plan")).toBe(false);
		expect(mockReply).not.toHaveBeenCalled();
	});

	it("does not hand the daemon's own run back to it", async () => {
		vi.stubEnv("ASSIST_DEFERRED_RUN", "1");

		expect(await deferToDaemon("Plan")).toBe(false);
		expect(mockReply).not.toHaveBeenCalled();
	});
});
