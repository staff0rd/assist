import { type CpuInfo, cpus } from "node:os";
import type { CpuReading } from "../../shared/CpuReading";
import { cpuHistorySamples } from "../../shared/cpuHistorySamples";
import { cpuUsagePercent } from "./cpuUsagePercent";

const SAMPLE_INTERVAL_MS = 5000;

let previous: CpuInfo[] = [];
let percent: number | null = null;
let history: number[] = [];
let timer: ReturnType<typeof setInterval> | undefined;

function sample(): void {
	const current = cpus();
	percent = cpuUsagePercent(previous, current);
	previous = current;
	if (percent !== null)
		history = [...history, percent].slice(-cpuHistorySamples);
}

export const cpuSampler = {
	start: (): void => {
		if (timer) return;
		previous = cpus();
		timer = setInterval(sample, SAMPLE_INTERVAL_MS);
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
	}),
};
