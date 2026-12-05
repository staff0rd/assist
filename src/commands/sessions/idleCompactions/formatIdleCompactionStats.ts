import type { IdleCompactionStats } from "../../../shared/db/idleCompactionStats";

const seconds = (ms: number | null) =>
	ms === null ? "-" : `${(ms / 1000).toFixed(1)}s`;

export function formatIdleCompactionStats(stats: IdleCompactionStats): string {
	if (stats.count === 0) return "No idle compactions recorded";
	const share = Math.round((stats.withinTtl / stats.count) * 100);
	return [
		`Idle compactions: ${stats.count}`,
		`Duration p50: ${seconds(stats.p50DurationMs)}, p90: ${seconds(stats.p90DurationMs)}`,
		`Within cache TTL (cache hit): ${stats.withinTtl}/${stats.count} (${share}%)`,
	].join("\n");
}
