import { activeUsageHold } from "./activeUsageHold";
import type { AutopilotDeps } from "./AutopilotDeps";
import { autopilotItemStatuses } from "./autopilotItemStatuses";
import type { AutopilotStatus } from "./AutopilotStatus";
import { autopilotNextTickAt } from "./autopilotNextTickAt";
import type { AutopilotRuns } from "./createAutopilotRuns";
import type { AutopilotStore } from "./createAutopilotStore";
import { predictionsStatus } from "./predictionsStatus";
import type { AutopilotTarget } from "./readAutopilotTarget";

export function autopilotStatusOf(
	target: AutopilotTarget,
	localNode: string,
	store: AutopilotStore,
	runs: AutopilotRuns,
	deps: AutopilotDeps,
): AutopilotStatus {
	const repo = store.repo(target.cwd);
	const scheduled = target.scheduledHere && !repo.paused;
	const running = runs.liveRun(target.cwd) ?? null;
	// why: a held tick stays due, so without the hold the next tick would read as now
	const usageHold = activeUsageHold(repo, target, deps, scheduled && !running);
	const next = usageHold
		? Date.parse(usageHold.resumesAt)
		: autopilotNextTickAt(repo, target.intervalMinutes);
	return {
		cwd: target.cwd,
		prompt: target.prompt,
		intervalMinutes: target.intervalMinutes,
		node: target.node ?? null,
		localNode,
		scheduledHere: target.scheduledHere,
		paused: repo.paused,
		failure:
			repo.failure ??
			(repo.pauseReason ? { at: "", reason: repo.pauseReason } : null),
		running,
		nextTickAt: scheduled
			? new Date(Math.max(next, Date.now())).toISOString()
			: null,
		usageHold,
		followUp: scheduled ? (repo.followUp ?? null) : null,
		lastTick: repo.ticks.at(-1) ?? null,
		runs: repo.ticks.filter((t) => t.outcome === "finished").reverse(),
		items: autopilotItemStatuses(repo, deps),
		...predictionsStatus(target, repo),
	};
}
