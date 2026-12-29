import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tabTurns } from "./tabTurns";

function work() {
	let finish = () => {};
	const done = new Promise<void>((resolve) => (finish = resolve));
	return { run: vi.fn(() => done), finish };
}

describe("tabTurns", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("waits for commands already on the tab, and holds back later ones until the sign-in ends", async () => {
		const [before, signin, after] = [work(), work(), work()];
		const all = [
			tabTurns.shared(1, before.run),
			tabTurns.alone(1, signin.run),
			tabTurns.shared(1, after.run),
		];
		await vi.advanceTimersByTimeAsync(200);
		expect(signin.run).not.toHaveBeenCalled();
		before.finish();
		await vi.advanceTimersByTimeAsync(200);
		expect(signin.run).toHaveBeenCalled();
		expect(after.run).not.toHaveBeenCalled();
		signin.finish();
		await vi.advanceTimersByTimeAsync(200);
		expect(after.run).toHaveBeenCalled();
		after.finish();
		await Promise.all(all);
	});

	it("leaves other tabs alone", async () => {
		const signin = work();
		const signing = tabTurns.alone(1, signin.run);
		await expect(tabTurns.shared(2, async () => "read")).resolves.toBe("read");
		signin.finish();
		await vi.advanceTimersByTimeAsync(100);
		await signing;
	});

	it("holds back a command that covers several tabs while one is signing in", async () => {
		const [signin, read] = [work(), work()];
		const signing = tabTurns.alone(2, signin.run);
		const reading = tabTurns.shared([1, 2], read.run);
		await vi.advanceTimersByTimeAsync(200);
		expect(read.run).not.toHaveBeenCalled();
		signin.finish();
		await vi.advanceTimersByTimeAsync(200);
		expect(read.run).toHaveBeenCalled();
		read.finish();
		await Promise.all([signing, reading]);
	});

	it("gives up without filling when a command never leaves the tab, then lets others on", async () => {
		const [stuck, signin] = [work(), work()];
		const staying = tabTurns.shared(1, stuck.run);
		const signing = expect(tabTurns.alone(1, signin.run)).rejects.toThrow(
			"nothing was filled",
		);
		await vi.advanceTimersByTimeAsync(16_000);
		await signing;
		expect(signin.run).not.toHaveBeenCalled();
		await expect(tabTurns.shared(1, async () => "read")).resolves.toBe("read");
		stuck.finish();
		await staying;
	});
});
