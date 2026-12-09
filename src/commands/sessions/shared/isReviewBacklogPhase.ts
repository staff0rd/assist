import { REVIEW_PHASE_NAME } from "../../backlog/buildPhasePrompt";
import type { SessionBacklogPhase } from "./SessionBacklogPhase";

export function isReviewBacklogPhase(phase: SessionBacklogPhase): boolean {
	if (phase.phaseName === REVIEW_PHASE_NAME) return true;
	return phase.totalPhases != null && phase.phase >= phase.totalPhases;
}
