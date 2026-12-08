import type { AutopilotStarted } from "./AutopilotStarted";
import type { AutopilotStore } from "./createAutopilotStore";
import { predictionPrompt } from "./predictionPrompt";
import type { AutopilotTarget } from "./readAutopilotTarget";

/** Launch a tick for predictions that left pending, once nothing holds it back. True when it launched. */
export function wakeOnPredictions(
	store: AutopilotStore,
	started: AutopilotStarted,
	target: AutopilotTarget,
): boolean {
	if (!target.predictions) return false;
	const { runs } = started;
	runs.settle(target.cwd);
	const repo = store.repo(target.cwd);
	const wake = repo.predictions?.wake;
	if (!wake?.length || repo.paused || runs.liveRun(target.cwd)) return false;
	if (started.deps.usageHold?.(target.harness)) return false;
	store.update(target.cwd, (next) => {
		if (next.predictions) next.predictions.wake = undefined;
	});
	runs.launch(
		{ ...target, prompt: predictionPrompt(target.prompt, wake) },
		"prediction",
	);
	return true;
}
