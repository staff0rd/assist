import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotStarted } from "./AutopilotStarted";
import type { AutopilotStatus } from "./AutopilotStatus";
import { autopilotItemControls } from "./autopilotItemControls";
import { autopilotRunReports } from "./autopilotRunReports";
import { autopilotStatuses } from "./autopilotStatuses";
import { controlAutopilotTarget } from "./controlAutopilotTarget";
import { createAutopilotRuns } from "./createAutopilotRuns";
import { createItemStatusCache } from "./createItemStatusCache";
import {
	type AutopilotStore,
	createAutopilotStore,
} from "./createAutopilotStore";
import { currentRunIds } from "./currentRunIds";
import {
	type AutopilotControlResult,
	runAutopilotNow,
} from "./runAutopilotNow";
import { remapAutopilotRecord } from "./remapAutopilotRecord";
import { setAutopilotPaused } from "./setAutopilotPaused";
import { tickAutopilot } from "./tickAutopilot";

const CHECK_MS = 60_000;

export function createAutopilotScheduler(
	store: AutopilotStore = createAutopilotStore(),
) {
	let started: AutopilotStarted | undefined;

	const tick = (): void => tickAutopilot(store, started);

	return {
		start(deps: AutopilotDeps, restoredIds?: Map<string, string>): () => void {
			started = {
				deps,
				runs: createAutopilotRuns(store, deps),
				items: createItemStatusCache(deps),
				nudges: new Map(),
			};
			store.load();
			if (restoredIds) remapAutopilotRecord(store, restoredIds);
			tick();
			const timer = setInterval(tick, CHECK_MS);
			timer.unref();
			return () => clearInterval(timer);
		},
		status: (cwd: string): AutopilotStatus | undefined =>
			autopilotStatuses(store, started, cwd)[0],
		statuses: (): AutopilotStatus[] => autopilotStatuses(store, started),
		isCurrentRun: (sessionId: string): boolean =>
			currentRunIds(store).has(sessionId),
		runNow: (cwd: string): AutopilotControlResult =>
			controlAutopilotTarget(started, cwd, ({ runs }, target) =>
				runAutopilotNow(runs, target),
			),
		setPaused: (cwd: string, paused: boolean): AutopilotControlResult =>
			setAutopilotPaused(store, started, cwd, paused),
		...autopilotItemControls(store, () => started),
		...autopilotRunReports(store, () => started),
	};
}
