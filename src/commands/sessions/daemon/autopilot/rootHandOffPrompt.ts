import type { ContractPredictions } from "../../../backlog/autopilotRunContract";
import { formatLocalTime } from "../../../../shared/formatLocalTime";
import { summaryPrompt } from "./summaryPrompt";

function pendingCheckLine({ command, ids }: ContractPredictions): string {
	const known = ids.length ? ` It reports: ${ids.join(", ")}.` : "";
	return `The daemon polls \`${command}\` and starts a tick as soon as a prediction passes or fails.${known} If a prediction settles the check, name its id in --next too.`;
}

/** Autopilot's prompt to a run's own scheduled session holding the run open on a background wait past a tick. */
export function rootHandOffPrompt(
	nextTickAt: string,
	taskAge: string,
	predictions?: ContractPredictions,
): string {
	return [
		`Autopilot skipped its scheduled tick because this session, the last tick, is holding the run open while it waits on a background task (running ${taskAge}). The next tick runs at ${formatLocalTime(nextTickAt)}.`,
		"Stop waiting now: stop the background task, commit your work, record the pending check in the run summary's --next, then end. Write it as `Check at <time>: <what to check and the expected result>`, with <time> in local time with its zone abbreviation, never UTC. If this session still holds the run at the next tick, autopilot pauses.",
		...(predictions ? [pendingCheckLine(predictions)] : []),
		summaryPrompt(),
	].join("\n\n");
}
