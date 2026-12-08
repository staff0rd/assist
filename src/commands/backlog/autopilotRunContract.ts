import { formatLocalTime } from "../../shared/formatLocalTime";

/** The repo's autopilot.predictionsCommand and the ids its last poll reported. */
export type ContractPredictions = { command: string; ids: string[] };

function checkAtLine(nextTick: string, item: string): string {
	return `- A check that can't be made before ${nextTick} belongs to that tick, not to this run. Record it in an item comment for the tick, e.g. \`assist backlog comment ${item} "Check at <time>: <what to check and the expected result>"\`, instead of waiting or sleeping in the background for it. Write <time> in local time with its zone abbreviation, like the next tick time above, never UTC.`;
}

function predictionLine(
	nextTick: string,
	item: string,
	{ command, ids }: ContractPredictions,
): string {
	const known = ids.length
		? `It reports: ${ids.join(", ")}.`
		: "It reports no predictions yet.";
	return `- A check that can't be made before ${nextTick} belongs to a prediction, not to this run. The daemon polls \`${command}\` and starts a tick as soon as a prediction passes or fails. ${known} Name the prediction id that settles the check in an item comment, e.g. \`assist backlog comment ${item} "Prediction <id>: <the expected result>"\`, instead of writing a Check at comment or waiting or sleeping in the background for it. If no prediction settles it, add one to what \`${command}\` reports.`;
}

/** What a backlog run started by an autopilot run owes the schedule's next tick. */
export function autopilotRunContract(
	nextTickAt: string,
	item: string,
	predictions?: ContractPredictions,
): string {
	const nextTick = formatLocalTime(nextTickAt);
	return [
		`This backlog run was started by an autopilot run. The schedule's tick is its observation loop: each tick judges the last item's prediction against live state, and this run is a worker. The next tick runs at ${nextTick}.`,
		"- Short waits that are part of the work are fine, e.g. a deploy settling or a minutes-long smoke check.",
		predictions
			? predictionLine(nextTick, item, predictions)
			: checkAtLine(nextTick, item),
		"- Handing a check to the tick counts as the user's instruction to complete: once every check you can't make before the next tick is recorded, run the completion steps, finish the item and end. Don't keep the item open for a check handed to the tick.",
	].join("\n");
}
