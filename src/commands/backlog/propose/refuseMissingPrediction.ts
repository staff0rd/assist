import { resolve } from "node:path";
import chalk from "chalk";
import { getProjectRoot, loadConfig } from "../../../shared/loadConfig";
import { nearestIds } from "./nearestIds";
import type { ProposedItem } from "./proposedItemSchema";
import { readPredictionIds } from "./readPredictionIds";

function predictionProblem(
	item: ProposedItem,
	registry: string,
): string | undefined {
	let ids: string[];
	try {
		ids = readPredictionIds(resolve(getProjectRoot(), registry));
	} catch (error) {
		return `${(error as Error).message}. Fix the registry (backlog.requirePrediction.registry) and re-run propose.`;
	}
	if (item.prediction && item.noPrediction)
		return 'give either "prediction" or "noPrediction", not both.';
	if (item.noPrediction) return undefined;
	if (!item.prediction)
		return `this repo requires every story to name a prediction. Add "prediction" with an id from ${registry}, or "noPrediction" with a one-line reason the story does not change behaviour, and re-run propose.`;
	if (ids.includes(item.prediction)) return undefined;
	const nearest = nearestIds(item.prediction, ids);
	const hint = nearest.length
		? ` Nearest ids: ${nearest.join(", ")}.`
		: " The registry has no ids.";
	return `prediction "${item.prediction}" is not in ${registry}.${hint}`;
}

export function refuseMissingPrediction(item: ProposedItem): boolean {
	const registry = loadConfig().backlog?.requirePrediction?.registry;
	if (!registry || item.type !== "story") return false;
	const problem = predictionProblem(item, registry);
	if (!problem) return false;
	console.error(chalk.red(`Error: ${problem}`));
	process.exitCode = 1;
	return true;
}
