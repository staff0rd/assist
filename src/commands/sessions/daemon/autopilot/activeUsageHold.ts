import type { UsageHold } from "../../../../shared/usageHold";
import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotRepoRecord } from "./AutopilotRecord";
import type { AutopilotTarget } from "./readAutopilotTarget";

/** The usage hold keeping a due scheduled tick back, if the last tick was held and nothing runs. */
export function activeUsageHold(
	repo: AutopilotRepoRecord,
	target: AutopilotTarget,
	deps: AutopilotDeps,
	scheduledIdle: boolean,
): UsageHold | null {
	if (!scheduledIdle || repo.ticks.at(-1)?.blockedBy !== "usage") return null;
	return deps.usageHold?.(target.harness) ?? null;
}
