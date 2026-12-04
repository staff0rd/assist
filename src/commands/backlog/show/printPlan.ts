import chalk from "chalk";
import { REVIEW_PHASE_NAME } from "../buildPhasePrompt";
import { isDocsRefreshItem } from "../isDocsRefreshItem";
import type { BacklogItem, PlanPhase } from "../types";
import { phaseHeader, printPhase, printPhaseSessions } from "./printPhase";

function reviewPhaseIndex(plan: PlanPhase[]): number {
	return plan.at(-1)?.name === REVIEW_PHASE_NAME
		? plan.length - 1
		: plan.length;
}

function printReviewSessions(item: BacklogItem, planLength: number): void {
	const sessions = (item.phaseSessions ?? []).filter(
		(s) => s.phaseIdx >= planLength,
	);
	if (sessions.length === 0) return;
	const isCurrent = item.currentPhase === planLength + 1;
	console.log(phaseHeader(planLength, REVIEW_PHASE_NAME, isCurrent));
	printPhaseSessions(sessions);
}

export function printPlan(item: BacklogItem): void {
	if (!item.plan || item.plan.length === 0) return;

	const plan = item.plan;
	const reviewIdx = isDocsRefreshItem(item)
		? Number.POSITIVE_INFINITY
		: reviewPhaseIndex(plan);
	console.log(chalk.bold("Plan"));
	for (const [i, phase] of plan.entries()) {
		const isCurrent = item.currentPhase === i + 1;
		const sessions = (item.phaseSessions ?? []).filter((s) =>
			i === reviewIdx ? s.phaseIdx >= i : s.phaseIdx === i,
		);
		printPhase(phase, i, isCurrent, sessions);
	}
	if (reviewIdx === plan.length) printReviewSessions(item, plan.length);
	console.log();
}
