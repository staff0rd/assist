import { REVIEW_PHASE_NAME } from "../buildPhasePrompt";
import type { BacklogItem } from "../types";
import { phaseHeader, printPhaseSessions } from "./printPhase";
import { printManualChecks } from "./printManualChecks";

export function printReview(item: BacklogItem, planLength: number): void {
	const sessions = (item.phaseSessions ?? []).filter(
		(s) => s.phaseIdx >= planLength,
	);
	if (sessions.length === 0 && !item.manualChecks?.length) return;
	const isCurrent = item.currentPhase === planLength + 1;
	console.log(phaseHeader(planLength, REVIEW_PHASE_NAME, isCurrent));
	printManualChecks(item.manualChecks);
	printPhaseSessions(sessions);
}
