import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { quitProcess } from "./quitProcess";

vi.mock("node:timers/promises", () => ({
	setTimeout: async (ms: number) => void vi.advanceTimersByTime(ms),
}));

const createProbe = () => ({
	run: vi.fn(async (_command: string, _args: string[]) => ""),
	runScript: vi.fn(async (_script: string, _timeout?: number) => "closed"),
	kill: vi.fn((_pid: number) => {}),
	isAlive: vi.fn(async () => false).mockResolvedValueOnce(true),
});

describe("quitProcess", () => {
	let probe: ReturnType<typeof createProbe>;

	beforeEach(() => {
		vi.useFakeTimers();
		probe = createProbe();
	});
	afterEach(() => vi.useRealTimers());

	it("asks only the given process on macOS, and waits for it to end", async () => {
		expect(await quitProcess("macos", 101, probe)).toBe(true);
		expect(probe.run).toHaveBeenCalledOnce();
		expect(probe.run.mock.calls[0][1].at(-1)).toBe("101");
		expect(probe.kill).not.toHaveBeenCalled();
		expect(probe.isAlive.mock.calls).toEqual([[101], [101]]);
	});

	it("signals only the given process on Linux, and waits for it to end", async () => {
		expect(await quitProcess("linux", 101, probe)).toBe(true);
		expect(probe.kill).toHaveBeenCalledExactlyOnceWith(101);
		expect(probe.run).not.toHaveBeenCalled();
		expect(probe.isAlive).toHaveBeenCalledTimes(2);
	});

	it("takes one that had already ended as quit", async () => {
		probe.isAlive.mockReset().mockResolvedValue(false);
		probe.kill.mockImplementation(() => {
			throw Object.assign(new Error("no such process"), { code: "ESRCH" });
		});
		expect(await quitProcess("linux", 101, probe)).toBe(true);
	});

	it.each(["macos", "linux"])(
		"gives up on one that stays open on %s",
		async (host) => {
			probe.isAlive.mockReset().mockResolvedValue(true);
			expect(await quitProcess(host, 101, probe)).toBe(false);
		},
	);

	it("has Windows close the given process, whose id means nothing in WSL", async () => {
		expect(await quitProcess("windows", 101, probe)).toBe(true);
		expect(probe.runScript.mock.calls[0][0]).toContain("Quit(101,");
		expect(probe.kill).not.toHaveBeenCalled();
		expect(probe.isAlive).not.toHaveBeenCalled();
	});

	it("says when Windows did not close it", async () => {
		probe.runScript.mockResolvedValueOnce("open");
		expect(await quitProcess("windows", 101, probe)).toBe(false);
		probe.runScript.mockRejectedValueOnce(new Error("timed out"));
		expect(await quitProcess("windows", 101, probe)).toBe(false);
	});
});
