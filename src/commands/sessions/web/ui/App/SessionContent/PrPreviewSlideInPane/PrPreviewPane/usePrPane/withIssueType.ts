import type { PrDecisionDetails } from "../../../../../PrDecisionDetails";
import type { PaneIssueType } from "./usePaneIssueType";

type OnDecision = (
	decision: "approve" | "reject",
	details: PrDecisionDetails,
) => void;

export function withIssueType(
	onDecision: OnDecision,
	issueType: Pick<PaneIssueType, "options" | "selected">,
): OnDecision {
	if (!issueType.options) return onDecision;
	return (decision, details) =>
		onDecision(decision, { ...details, issueType: issueType.selected });
}
