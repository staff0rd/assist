import { withoutResumeSession } from "../../shared/spawnClaude";
import { isDocsRefreshItem } from "./isDocsRefreshItem";
import { runPhases } from "./runPhases";
import { type ReviewResult, runReview } from "./runReview";
import type { BacklogItem, BacklogRunOptions, PlanPhase } from "./types";

export async function runOnce(
	item: BacklogItem,
	startPhase: number,
	plan: PlanPhase[],
	spawnOptions?: BacklogRunOptions,
): Promise<
	ReviewResult | { kind: "fail" } | { kind: "paused" } | { kind: "parked" }
> {
	// why: resume only reaches the review when the restart interrupted the review.
	const reviewOptions =
		startPhase >= plan.length
			? spawnOptions
			: withoutResumeSession(spawnOptions);
	const phases = await runPhases(item, startPhase, plan, spawnOptions);
	if (phases.kind === "fail") return { kind: "fail" };
	if (phases.kind === "paused") return { kind: "paused" };
	if (phases.kind === "parked") return { kind: "parked" };
	// why: the Refresh docs phase already got the user's approval and marked the item done.
	if (isDocsRefreshItem(item)) return { kind: "done" };
	return runReview(item, plan, reviewOptions);
}
