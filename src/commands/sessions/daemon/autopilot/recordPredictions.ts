import type { Prediction } from "./AutopilotRecord";
import type { AutopilotStore } from "./createAutopilotStore";
import type { PredictionsResult } from "./runPredictionsCommand";

function resolved(
	previous: Record<string, string>,
	predictions: Prediction[],
): Prediction[] {
	return predictions.filter(
		(p) => previous[p.id] === "pending" && p.status !== "pending",
	);
}

function mergeWake(wake: Prediction[] | undefined, changed: Prediction[]) {
	const ids = new Set(changed.map((p) => p.id));
	return [...(wake ?? []).filter((p) => !ids.has(p.id)), ...changed];
}

/** Save a poll result; returns the predictions that left pending. */
export function recordPredictions(
	store: AutopilotStore,
	cwd: string,
	result: PredictionsResult,
): Prediction[] {
	const at = new Date().toISOString();
	let changed: Prediction[] = [];
	store.update(cwd, (repo) => {
		const previous = repo.predictions ?? { statuses: {} };
		if (!result.ok) {
			repo.predictions = {
				...previous,
				polledAt: at,
				error: { at, reason: result.reason },
			};
			return;
		}
		changed = resolved(previous.statuses, result.predictions);
		const wake = mergeWake(previous.wake, changed);
		repo.predictions = {
			polledAt: at,
			statuses: Object.fromEntries(
				result.predictions.map((p) => [p.id, p.status]),
			),
			...(wake.length ? { wake } : {}),
		};
	});
	return changed;
}
