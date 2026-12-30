import type { AutopilotStore } from "./createAutopilotStore";

/** Root session ids of every repo's current run. */
export function currentRunIds(store: AutopilotStore): Set<string> {
	return new Set(
		store.cwds().flatMap((cwd) => store.repo(cwd).current?.sessionId ?? []),
	);
}
