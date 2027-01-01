import { type CpuInfo, cpus } from "node:os";
import type { CpuReading } from "../../shared/CpuReading";
import {
	CPU_SAMPLE_INTERVAL_MS,
	cpuHistorySampleCount,
} from "./cpuHistorySampleCount";
import type { CpuHistoryStore, CpuSample } from "./cpuHistoryStore";
import { cpuUsagePercent } from "./cpuUsagePercent";

let previous: CpuInfo[] = [];
let percent: number | null = null;
let history: CpuSample[] = [];
let samples = cpuHistorySampleCount(5);
let store: CpuHistoryStore | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

function windowStart(now: number): number {
	return now - samples * CPU_SAMPLE_INTERVAL_MS;
}

function loadHistory(): CpuSample[] {
	try {
		const since = windowStart(Date.now());
		return (store?.load() ?? [])
			.filter((sample) => sample.at > since)
			.sort((a, b) => a.at - b.at)
			.slice(-samples);
	} catch {
		return [];
	}
}

function saveHistory(): void {
	try {
		store?.save(history);
	} catch {
		// why: a failed save only loses history across a restart; sampling carries on.
	}
}

function sample(): void {
	const current = cpus();
	percent = cpuUsagePercent(previous, current);
	previous = current;
	if (percent === null) return;
	const now = Date.now();
	const since = windowStart(now);
	history = [...history, { at: now, percent }]
		.filter((entry) => entry.at > since)
		.slice(-samples);
	saveHistory();
}

export const cpuSampler = {
	start: (historyMinutes: number, historyStore?: CpuHistoryStore): void => {
		if (timer) return;
		samples = cpuHistorySampleCount(historyMinutes);
		store = historyStore;
		history = loadHistory();
		previous = cpus();
		timer = setInterval(sample, CPU_SAMPLE_INTERVAL_MS);
		timer.unref();
	},
	stop: (): void => {
		clearInterval(timer);
		timer = undefined;
		store = undefined;
		percent = null;
		history = [];
	},
	reading: (): CpuReading => ({
		percent,
		cores: previous.length,
		history: history.map((entry) => entry.percent),
		samples,
	}),
};
