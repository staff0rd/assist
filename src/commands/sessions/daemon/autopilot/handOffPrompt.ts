import {
	type ContractPredictions,
	autopilotRunContract,
} from "../../../backlog/autopilotRunContract";

/** Autopilot's prompt to a run member holding the run open on a background wait past a tick. */
export function handOffPrompt(
	nextTickAt: string,
	item: string | undefined,
	taskAge: string,
	predictions?: ContractPredictions,
): string {
	return [
		`Autopilot skipped its scheduled tick because this session is holding the run open while it waits on a background task (running ${taskAge}).`,
		autopilotRunContract(nextTickAt, item ?? "<item>", predictions),
		"Stop waiting now: stop the background task, record the pending check in an item comment as the contract above says, then finish the item and end. If this session still holds the run at the next tick, autopilot pauses.",
	].join("\n\n");
}
