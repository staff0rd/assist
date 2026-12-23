import type { PreviewDecision } from "../sessions/shared/PreviewDecision";
import { printApprovedComments } from "../sessions/shared/printApprovedComments";
import type { HandoffMode } from "./planHandoffLaunch";

/** Hands the agent the comments left on approval, with how to start the session once they are applied. */
export function returnApprovalComments(
	mode: HandoffMode,
	decision: PreviewDecision,
): void {
	printApprovedComments(decision);
	console.log(
		`No ${mode} session was started yet. Edit the prompt to apply every comment, changing nothing else, then re-run the same command with the edited prompt and --confirmed. That starts the session without another preview. Only the prompt is sent, so do not quote or mention the comments in it.`,
	);
}
