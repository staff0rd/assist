import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestRestart } from "./daemon/requestRestart";
import { restartSessions } from "./restartSessions";

vi.mock("./daemon/requestRestart", () => ({ requestRestart: vi.fn() }));

describe("restartSessions", () => {
	beforeEach(() => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.clearAllMocks();
		process.exitCode = undefined;
	});

	it("restarts a session, resuming its conversation", async () => {
		vi.mocked(requestRestart).mockResolvedValue({ ok: true });

		await restartSessions(["3"]);

		expect(requestRestart).toHaveBeenCalledWith("3", false);
		expect(console.log).toHaveBeenCalledWith("Session 3 restarted.");
		expect(process.exitCode).toBeUndefined();
	});

	it("starts a session over with --fresh", async () => {
		vi.mocked(requestRestart).mockResolvedValue({ ok: true });

		await restartSessions(["laptop:3"], { fresh: true });

		expect(requestRestart).toHaveBeenCalledWith("laptop:3", true);
		expect(console.log).toHaveBeenCalledWith("Session laptop:3 started over.");
	});

	it("prints an unknown id's reason and exits non-zero", async () => {
		const reason = "Session 9 is no longer tracked and can't be restarted.";
		vi.mocked(requestRestart).mockResolvedValue({ ok: false, reason });

		await restartSessions(["9"]);

		expect(console.error).toHaveBeenCalledWith(`Session 9: ${reason}`);
		expect(process.exitCode).toBe(1);
	});

	it("reports each session and fails when any restart is refused", async () => {
		const reason = "Session x can't be restarted (no resumable command).";
		vi.mocked(requestRestart)
			.mockResolvedValueOnce({ ok: true })
			.mockResolvedValueOnce({ ok: false, reason })
			.mockResolvedValueOnce({ ok: true });

		await restartSessions(["1", "2", "3"]);

		expect(console.log).toHaveBeenCalledWith("Session 1 restarted.");
		expect(console.error).toHaveBeenCalledWith(`Session 2: ${reason}`);
		expect(console.log).toHaveBeenCalledWith("Session 3 restarted.");
		expect(process.exitCode).toBe(1);
	});

	it("keeps restarting the rest after a request throws", async () => {
		vi.mocked(requestRestart)
			.mockRejectedValueOnce(new Error("socket closed"))
			.mockResolvedValueOnce({ ok: true });

		await restartSessions(["1", "laptop:2"], { fresh: true });

		expect(requestRestart).toHaveBeenNthCalledWith(2, "laptop:2", true);
		expect(console.error).toHaveBeenCalledWith("Session 1: socket closed");
		expect(console.log).toHaveBeenCalledWith("Session laptop:2 started over.");
		expect(process.exitCode).toBe(1);
	});

	it("reports a daemon that is not running", async () => {
		vi.mocked(requestRestart).mockRejectedValue(
			new Error("No sessions daemon is running"),
		);

		await restartSessions(["3"]);

		expect(console.error).toHaveBeenCalledWith(
			"Session 3: No sessions daemon is running",
		);
		expect(process.exitCode).toBe(1);
	});
});
