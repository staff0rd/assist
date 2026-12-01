import { daemonLog } from "../daemonLog";
import type { AutopilotStore } from "./createAutopilotStore";

/** Rewrite each repo's session ids to the ids their sessions were restored under; drop a live run whose root was not restored. */
export function remapAutopilotRecord(
	store: AutopilotStore,
	restoredIds: Map<string, string>,
): void {
	for (const cwd of store.cwds()) {
		const { current, followUp, failure } = store.repo(cwd);
		const remap = (id: string | undefined) => {
			const restored = id == null ? undefined : restoredIds.get(id);
			return restored != null && restored !== id ? restored : undefined;
		};
		const dropped = current && !restoredIds.has(current.sessionId);
		const runId = remap(current?.sessionId);
		const followUpId = remap(followUp?.sessionId);
		const failureId = remap(failure?.sessionId);
		if (!dropped && !runId && !followUpId && !failureId) continue;
		if (dropped)
			daemonLog(
				`autopilot: ${cwd} run ${current.sessionId} was not restored; clearing its live run`,
			);
		if (runId)
			daemonLog(
				`autopilot: ${cwd} run relinked to session ${current?.sessionId} -> ${runId}`,
			);
		store.update(cwd, (repo) => {
			if (dropped) repo.current = undefined;
			if (runId && repo.current) repo.current.sessionId = runId;
			if (followUpId && repo.followUp) repo.followUp.sessionId = followUpId;
			if (failureId && repo.failure) repo.failure.sessionId = failureId;
		});
	}
}
