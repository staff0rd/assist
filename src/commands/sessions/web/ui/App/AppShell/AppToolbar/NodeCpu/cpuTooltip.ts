import type { CpuReading } from "../../../../../../shared/CpuReading";

export function cpuTooltip(
	machine: string,
	reading: CpuReading | undefined,
): string {
	if (!reading || reading.percent === null) return "Measuring CPU usage…";
	const cores = `${reading.cores} ${reading.cores === 1 ? "core" : "cores"}`;
	return `${machine}: ${reading.percent}% of ${cores} in use`;
}
