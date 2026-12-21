import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createScanLinger } from "./createScanLinger";

describe("createScanLinger", () => {
	const show = vi.fn();
	const hide = vi.fn();
	const linger = () => createScanLinger({ lingerMs: 4000, show, hide });

	beforeEach(() => {
		vi.useFakeTimers();
		show.mockClear();
		hide.mockClear();
	});
	afterEach(() => vi.useRealTimers());

	it("shows on a probe and hides 4s after it finishes", () => {
		linger().begin()();
		expect(show).toHaveBeenCalledOnce();
		vi.advanceTimersByTime(3999);
		expect(hide).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(hide).toHaveBeenCalledOnce();
	});

	it("restarts the timer on each probe and hides 4s after the last", () => {
		const scan = linger();
		scan.begin()();
		vi.advanceTimersByTime(3000);
		scan.begin()();
		vi.advanceTimersByTime(3000);
		expect(hide).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1000);
		expect(hide).toHaveBeenCalledOnce();
	});

	it("stays shown while a probe is still in flight", () => {
		const scan = linger();
		const slow = scan.begin();
		scan.begin()();
		vi.advanceTimersByTime(10_000);
		expect(hide).not.toHaveBeenCalled();
		slow();
		slow();
		vi.advanceTimersByTime(4000);
		expect(hide).toHaveBeenCalledOnce();
	});
});
