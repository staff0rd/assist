import { cpus } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CpuHistoryStore, CpuSample } from "./cpuHistoryStore";
import { cpuSampler } from "./cpuSampler";

vi.mock("node:os", () => ({ cpus: vi.fn() }));

function setTimes(busy: number, idle: number): void {
	const times = { user: busy, nice: 0, sys: 0, idle, irq: 0 };
	vi.mocked(cpus).mockReturnValue([
		{ model: "test", speed: 1, times },
		{ model: "test", speed: 1, times },
	]);
}

beforeEach(() => {
	vi.useFakeTimers();
	setTimes(100, 100);
	cpuSampler.start(1);
});

afterEach(() => {
	cpuSampler.stop();
	vi.useRealTimers();
});

describe("cpuSampler", () => {
	it("knows the core count but has no reading before the first interval", () => {
		expect(cpuSampler.reading()).toEqual({
			percent: null,
			cores: 2,
			history: [],
			samples: 12,
		});
	});

	it("reports usage over the latest interval", () => {
		setTimes(180, 120);
		vi.advanceTimersByTime(5000);
		expect(cpuSampler.reading()).toEqual({
			percent: 80,
			cores: 2,
			history: [80],
			samples: 12,
		});

		setTimes(190, 210);
		vi.advanceTimersByTime(5000);
		expect(cpuSampler.reading()).toEqual({
			percent: 10,
			cores: 2,
			history: [80, 10],
			samples: 12,
		});
	});

	it("keeps only the configured window, oldest first", () => {
		let busy = 100;
		let idle = 100;
		for (let percent = 1; percent <= 15; percent++) {
			busy += percent;
			idle += 100 - percent;
			setTimes(busy, idle);
			vi.advanceTimersByTime(5000);
		}
		expect(cpuSampler.reading().history).toEqual([
			4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
		]);
	});

	it("leaves an interval it could not measure out of the history", () => {
		setTimes(180, 120);
		vi.advanceTimersByTime(10_000);
		expect(cpuSampler.reading()).toEqual({
			percent: null,
			cores: 2,
			history: [80],
			samples: 12,
		});
	});

	it("sizes the history from the configured minutes", () => {
		cpuSampler.stop();
		cpuSampler.start(5);
		expect(cpuSampler.reading().samples).toBe(60);
	});

	describe("across a restart", () => {
		function memoryStore(saved: CpuSample[]): CpuHistoryStore & {
			saved: CpuSample[];
		} {
			const store = {
				saved,
				load: () => store.saved,
				save: (samples: CpuSample[]) => {
					store.saved = samples;
				},
			};
			return store;
		}

		function restartAfter(store: CpuHistoryStore, ms: number): void {
			cpuSampler.stop();
			vi.advanceTimersByTime(ms);
			cpuSampler.start(1, store);
		}

		it("saves each timestamped sample", () => {
			const store = memoryStore([]);
			cpuSampler.stop();
			cpuSampler.start(1, store);
			setTimes(180, 120);
			vi.advanceTimersByTime(5000);
			expect(store.saved).toEqual([{ at: Date.now(), percent: 80 }]);
		});

		it("shows the samples still within the window after a restart", () => {
			const store = memoryStore([]);
			cpuSampler.stop();
			cpuSampler.start(1, store);
			setTimes(180, 120);
			vi.advanceTimersByTime(5000);
			setTimes(190, 210);
			vi.advanceTimersByTime(5000);

			restartAfter(store, 55_000);
			expect(cpuSampler.reading().history).toEqual([10]);
		});

		it("starts empty when the window has passed since the last sample", () => {
			const store = memoryStore([{ at: Date.now(), percent: 50 }]);
			restartAfter(store, 60_000);
			expect(cpuSampler.reading().history).toEqual([]);
		});

		it("starts empty and keeps sampling when the history cannot be read", () => {
			const store = memoryStore([]);
			store.load = () => {
				throw new Error("unreadable");
			};
			store.save = () => {
				throw new Error("read-only");
			};
			restartAfter(store, 0);
			expect(cpuSampler.reading().history).toEqual([]);
			setTimes(180, 120);
			vi.advanceTimersByTime(5000);
			expect(cpuSampler.reading().history).toEqual([80]);
		});
	});
});
