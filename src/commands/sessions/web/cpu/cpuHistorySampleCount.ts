export const CPU_SAMPLE_INTERVAL_MS = 5000;

export function cpuHistorySampleCount(minutes: number): number {
	return Math.max(2, Math.round((minutes * 60_000) / CPU_SAMPLE_INTERVAL_MS));
}
