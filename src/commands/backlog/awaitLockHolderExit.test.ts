import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./acquireLock", () => ({ foreignLockHolder: vi.fn() }));

import { foreignLockHolder } from "./acquireLock";
import { awaitLockHolderExit } from "./awaitLockHolderExit";

const mockLockHolder = vi.mocked(foreignLockHolder);
const holder = { pid: 4242, timestamp: "2026-12-04T23:07:00.000Z" };

describe("awaitLockHolderExit", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("returns null at once when nothing holds the lock", async () => {
		mockLockHolder.mockReturnValue(null);

		expect(await awaitLockHolderExit(1)).toBeNull();
		expect(mockLockHolder).toHaveBeenCalledTimes(1);
	});

	it("returns null once the holder exits within the timeout", async () => {
		mockLockHolder
			.mockReturnValueOnce(holder)
			.mockReturnValueOnce(holder)
			.mockReturnValue(null);

		const result = awaitLockHolderExit(1, 5000);
		await vi.advanceTimersByTimeAsync(1000);

		expect(await result).toBeNull();
	});

	it("returns the holder when it is still alive at the timeout", async () => {
		mockLockHolder.mockReturnValue(holder);

		const result = awaitLockHolderExit(1, 5000);
		await vi.advanceTimersByTimeAsync(6000);

		expect(await result).toEqual(holder);
	});
});
