import { restartForUpdate } from "./restartForUpdate";
import type { UpdateDeps } from "./types";

const RESUME_WITHIN_MS = 5 * 60_000;

/** Finishes a restart that this web server was itself stopped during. */
export async function resumeUpdate(deps: UpdateDeps): Promise<void> {
	const last = deps.attempts.get();
	if (last?.state !== "restarting" || last.port !== deps.port) return;
	if (Date.now() - last.at >= RESUME_WITHIN_MS)
		return deps.attempts.set({
			...last,
			state: "failed",
			reason: "the assist web server stopped during the restart",
		});
	const release = deps.agent.holdCommands(last.browser);
	await restartForUpdate(deps, last).finally(release);
}
