import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { quitProcess } from "./quitProcess";

vi.mock("node:timers/promises", () => ({
	setTimeout: async (ms: number) => void vi.advanceTimersByTime(ms),
}));

describe("quitProcess", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("asks only the given process, and waits for it to end", async () => {
		const run = vi.fn(async (_command: string, _args: string[]) => "");
		const isAlive = vi.fn().mockReturnValue(false).mockReturnValueOnce(true);
		expect(await quitProcess(101, run, isAlive)).toBe(true);
		expect(run).toHaveBeenCalledOnce();
		expect(run.mock.calls[0][1].at(-1)).toBe("101");
		expect(isAlive.mock.calls).toEqual([[101], [101]]);
	});

	it("gives up on one that stays open", async () => {
		expect(
			await quitProcess(
				101,
				async () => "",
				() => true,
			),
		).toBe(false);
	});
});
