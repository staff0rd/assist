import chalk from "chalk";
import { harnessAdapter } from "../../shared/harnessAdapters/harnessAdapter";
import { buildFeature } from "../../shared/harnessAdapters/harnessFeatures";
import { acquireLock, foreignLockHolder, releaseLock } from "./acquireLock";
import { awaitLockHolderExit } from "./awaitLockHolderExit";
import { releaseLockOnSignal } from "./releaseLockOnSignal";
import { launchBlocker } from "../../shared/harnessAdapters/launchBlocker";
import { parseItemId } from "./formatItemId";
import { reportDuplicateRun } from "./reportDuplicateRun";
import type { BacklogRunOptions } from "./types";
import { runLocked } from "./runLocked";

export async function run(
	id: string,
	spawnOptions?: BacklogRunOptions,
): Promise<boolean> {
	const blocker = launchBlocker(
		harnessAdapter(spawnOptions?.harness),
		buildFeature,
		spawnOptions?.resumeSessionId,
	);
	if (blocker) {
		console.error(chalk.red(blocker));
		process.exitCode = 1;
		return false;
	}
	const itemId = parseItemId(id);
	// A restored session's pre-restart process may still be exiting and holding the lock.
	const holder = spawnOptions?.resumeSessionId
		? await awaitLockHolderExit(itemId)
		: foreignLockHolder(itemId);
	if (holder) {
		reportDuplicateRun(itemId, holder);
		return false;
	}
	acquireLock(itemId);
	const disposeSignalRelease = releaseLockOnSignal(itemId);
	try {
		return await runLocked(id, spawnOptions);
	} finally {
		disposeSignalRelease();
		releaseLock(itemId);
	}
}
