import type { AutopilotRepoRecord } from "./AutopilotRecord";
import type { AutopilotStatus } from "./AutopilotStatus";
import type { AutopilotTarget } from "./readAutopilotTarget";

/** The status's predictions field, present only when the target has a predictions command. */
export function predictionsStatus(
	target: AutopilotTarget,
	repo: AutopilotRepoRecord,
): Pick<AutopilotStatus, "predictions"> {
	if (!target.predictions) return {};
	return {
		predictions: {
			command: target.predictions.command,
			...(repo.predictions ?? { statuses: {} }),
		},
	};
}
