import type { ContractPredictions } from "../../../backlog/autopilotRunContract";
import type { AutopilotStore } from "./createAutopilotStore";
import type { AutopilotTarget } from "./readAutopilotTarget";

/** The target's predictions command and last polled ids, when it has one. */
export function contractPredictions(
	store: AutopilotStore,
	target: AutopilotTarget,
): ContractPredictions | undefined {
	if (!target.predictions) return undefined;
	return {
		command: target.predictions.command,
		ids: Object.keys(store.repo(target.cwd).predictions?.statuses ?? {}),
	};
}
