import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./acquireLock", () => ({ releaseLock: vi.fn() }));

import { releaseLock } from "./acquireLock";
import { releaseLockOnSignal } from "./releaseLockOnSignal";

describe("releaseLockOnSignal", () => {
	let dispose: () => void;

	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
		dispose = releaseLockOnSignal(7);
	});

	afterEach(() => {
		dispose();
		vi.restoreAllMocks();
	});

	it.each([
		["SIGTERM", 143],
		["SIGHUP", 129],
		["SIGINT", 130],
	] as const)("releases the lock and exits on %s", (signal, code) => {
		process.emit(signal, signal);

		expect(releaseLock).toHaveBeenCalledWith(7);
		expect(process.exit).toHaveBeenCalledWith(code);
	});

	it("stops handling signals once disposed", () => {
		const before = process.listenerCount("SIGTERM");
		dispose();

		expect(process.listenerCount("SIGTERM")).toBe(before - 1);
	});
});
