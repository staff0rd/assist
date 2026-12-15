import { daemonLog } from "../daemonLog";
import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotRun } from "./AutopilotRecord";
import type { AutopilotStore } from "./createAutopilotStore";
import { pauseOnFailure } from "./pauseOnFailure";
import type { AutopilotRunFailure } from "./runFailure";

const PAUSE_AFTER = 3;

/** Record a root that errored before its first turn as a failed tick, pausing only once it happens PAUSE_AFTER times in a row. */
export function retryPreTurnFailure(
	store: AutopilotStore,
	deps: AutopilotDeps,
	cwd: string,
	run: AutopilotRun,
	{ preTurn: _, ...failure }: AutopilotRunFailure,
): void {
	const count = (store.repo(cwd).preTurnFailures ?? 0) + 1;
	daemonLog(
		`autopilot: ${cwd} run ${run.sessionId} failed before its first turn (${count} in a row): ${failure.reason}`,
	);
	store.addTick(
		cwd,
		{
			outcome: "failed",
			sessionId: run.sessionId,
			reason: failure.reason,
			startedAt: run.startedAt,
		},
		(repo) => {
			repo.current = undefined;
			repo.preTurnFailures = count;
		},
	);
	if (count < PAUSE_AFTER) return;
	pauseOnFailure(store, deps, cwd, {
		...failure,
		reason: `${failure.reason} (${count} consecutive failures before the first turn)`,
	});
}
