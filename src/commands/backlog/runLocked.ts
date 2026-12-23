import { prepareRun } from "./prepareRun";
import { resumeDoneConversation } from "./resumeDoneConversation";
import type { BacklogRunOptions } from "./types";
import { runPrepared } from "./runPrepared";
import { withoutResumeSession } from "../../shared/spawnClaude";
import { logProgress } from "./logProgress";
import { readyRunStart } from "./readyRunStart";

export async function runLocked(
	id: string,
	spawnOptions?: BacklogRunOptions,
): Promise<boolean> {
	const prepared = await prepareRun(id, spawnOptions?.resumeSessionId);
	if (!prepared) return false;
	if ("kind" in prepared) {
		return resumeDoneConversation(prepared, spawnOptions);
	}

	if (
		!(await readyRunStart(
			id,
			prepared.item,
			spawnOptions?.resumeSessionId,
			spawnOptions?.harness,
		))
	)
		return true;
	logProgress(prepared);
	return runPrepared(
		id,
		prepared,
		prepared.dropResume ? withoutResumeSession(spawnOptions) : spawnOptions,
	);
}
