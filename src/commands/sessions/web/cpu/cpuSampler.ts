import { type CpuInfo, cpus } from "node:os";
import type { CpuReading } from "../../shared/CpuReading";
import {
	CPU_SAMPLE_INTERVAL_MS,
	cpuHistorySampleCount,
} from "./cpuHistorySampleCount";
import { cpuUsagePercent } from "./cpuUsagePercent";

let previous: CpuInfo[] = [];
let percent: number | null = null;
let history: number[] = [];
let samples = cpuHistorySampleCount(5);
let timer: ReturnType<typeof setInterval> | undefined;

function sample(): void {
	const current = cpus();
	percent = cpuUsagePercent(previous, current);
	previous = current;
	if (percent !== null) history = [...history, percent].slice(-samples);
}

export const cpuSampler = {
	start: (historyMinutes: number): void => {
		if (timer) return;
		samples = cpuHistorySampleCount(historyMinutes);
		previous = cpus();
		timer = setInterval(sample, CPU_SAMPLE_INTERVAL_MS);
		timer.unref();
	},
	stop: (): void => {
		clearInterval(timer);
		timer = undefined;
		percent = null;
		history = [];
	},
	reading: (): CpuReading => ({
		percent,
		cores: previous.length,
		history,
		samples,
	}),
};
