import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const writeSignal = vi.fn();
const daemonQueuedCount = vi.fn();

vi.mock("./writeSignal", () => ({
	writeSignal: (...args: unknown[]) => writeSignal(...args),
}));
vi.mock("../sessions/shared/daemonQueuedCount", () => ({
	daemonQueuedCount: (id: string) => daemonQueuedCount(id),
}));

import { signalDone } from "./signalDone";

const originalSessionId = process.env.ASSIST_SESSION_ID;

beforeEach(() => {
	vi.clearAllMocks();
	vi.spyOn(console, "log").mockImplementation(() => {});
	vi.spyOn(console, "error").mockImplementation(() => {});
	process.env.ASSIST_SESSION_ID = "12";
	process.exitCode = undefined;
});

afterEach(() => {
	vi.restoreAllMocks();
	if (originalSessionId === undefined) delete process.env.ASSIST_SESSION_ID;
	else process.env.ASSIST_SESSION_ID = originalSessionId;
	process.exitCode = undefined;
});

describe("signalDone", () => {
	it("refuses without writing when messages are queued", async () => {
		daemonQueuedCount.mockResolvedValue(2);
		await signalDone(["a1"]);
		expect(daemonQueuedCount).toHaveBeenCalledWith("12");
		expect(writeSignal).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
		expect(vi.mocked(console.error).mock.calls[0][0]).toContain(
			"2 messages are queued",
		);
	});

	it("writes the signal when nothing is queued", async () => {
		daemonQueuedCount.mockResolvedValue(0);
		await signalDone(["a1"]);
		expect(writeSignal).toHaveBeenCalledWith("done", { ids: ["a1"] });
		expect(process.exitCode).toBeUndefined();
	});

	it("writes the signal without ids when none are given", async () => {
		daemonQueuedCount.mockResolvedValue(0);
		await signalDone([]);
		expect(writeSignal).toHaveBeenCalledWith("done", undefined);
	});

	it("fails open when the daemon is unreachable", async () => {
		daemonQueuedCount.mockResolvedValue(undefined);
		await signalDone([]);
		expect(writeSignal).toHaveBeenCalledWith("done", undefined);
		expect(process.exitCode).toBeUndefined();
	});

	it("fails open without asking the daemon when there is no session", async () => {
		delete process.env.ASSIST_SESSION_ID;
		await signalDone([]);
		expect(daemonQueuedCount).not.toHaveBeenCalled();
		expect(writeSignal).toHaveBeenCalledWith("done", undefined);
	});
});
