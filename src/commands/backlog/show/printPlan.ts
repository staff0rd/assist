import chalk from "chalk";
import { REVIEW_PHASE_NAME } from "../buildPhasePrompt";
import { isDocsRefreshItem } from "../isDocsRefreshItem";
import type { BacklogItem, PlanPhase } from "../types";
import { printPhase } from "./printPhase";
import { printReview } from "./printReview";

function reviewPhaseIndex(plan: PlanPhase[]): number {
	return plan.at(-1)?.name === REVIEW_PHASE_NAME
		? plan.length - 1
		: plan.length;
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
		const checks = i === reviewIdx ? item.manualChecks : undefined;
		printPhase(phase, i, isCurrent, sessions, checks);
	}
	if (reviewIdx === plan.length) printReview(item, plan.length);
	console.log();
}
