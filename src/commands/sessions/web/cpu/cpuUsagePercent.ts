import type { CpuInfo } from "node:os";

type CpuTimes = Pick<CpuInfo, "times">;

function sumTimes(cpus: CpuTimes[]): { idle: number; total: number } {
	let idle = 0;
	let total = 0;
	for (const { times } of cpus) {
		idle += times.idle;
		total += times.user + times.nice + times.sys + times.idle + times.irq;
	}
	return { idle, total };
}

export function cpuUsagePercent(
	previous: CpuTimes[],
	current: CpuTimes[],
): number | null {
	const before = sumTimes(previous);
	const after = sumTimes(current);
	const total = after.total - before.total;
	if (total <= 0) return null;
	const busy = 1 - (after.idle - before.idle) / total;
	return Math.round(Math.min(1, Math.max(0, busy)) * 100);
}
