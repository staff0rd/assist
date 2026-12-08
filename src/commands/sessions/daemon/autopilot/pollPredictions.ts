import { daemonLog } from "../daemonLog";
import type { AutopilotPredictions } from "./AutopilotRecord";
import type { AutopilotStore } from "./createAutopilotStore";
import type { AutopilotTarget } from "./readAutopilotTarget";
import { recordPredictions } from "./recordPredictions";
import { runPredictionsCommand } from "./runPredictionsCommand";

const polling = new Set<string>();

function isDue(record: AutopilotPredictions | undefined, minutes: number) {
	if (!record?.polledAt) return true;
	return Date.now() >= Date.parse(record.polledAt) + minutes * 60_000;
}

/** Run the target's predictions command when due; onChange fires when one left pending. */
export async function pollPredictions(
	store: AutopilotStore,
	target: AutopilotTarget,
	onChange: () => void,
	run: typeof runPredictionsCommand = runPredictionsCommand,
): Promise<void> {
	const config = target.predictions;
	if (!config || polling.has(target.cwd)) return;
	if (!isDue(store.repo(target.cwd).predictions, config.pollMinutes)) return;
	polling.add(target.cwd);
	try {
		const result = await run(config.command, target.cwd);
		if (!result.ok)
			daemonLog(
				`autopilot: ${target.cwd} predictions command failed: ${result.reason}`,
			);
		const changed = recordPredictions(store, target.cwd, result);
		if (changed.length) {
			daemonLog(
				`autopilot: ${target.cwd} predictions resolved: ${changed.map((p) => `${p.id}=${p.status}`).join(", ")}`,
			);
			onChange();
		}
	} finally {
		polling.delete(target.cwd);
	}
}
