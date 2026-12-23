import type { NodeBranchStart } from "../sessions/daemon/requestBranchStart";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { appendPreviewTarget } from "../sessions/shared/previewCommandKey";
import { handoffApprovals, type HandoffTarget } from "./handoffApprovals";
import { handoffPreview } from "./handoffPreview";
import type { ApprovedHandoff, HandoffMode } from "./planHandoffLaunch";
import { returnApprovalComments } from "./returnApprovalComments";

/** Previews the prompt in the session's pane; undefined when it was approved with comments the agent must apply first. */
export async function previewHandoff(
	target: HandoffTarget & { mode: HandoffMode },
	prompt: string,
	start: NodeBranchStart | undefined,
): Promise<ApprovedHandoff | undefined> {
	const { sessionId, mode, cwd, branch } = target;
	appendPreviewTarget(branch ? `${cwd} ${branch}` : cwd);
	const decision = await awaitPreviewApproval(
		"Session prompt preview",
		handoffPreview(sessionId, { mode, cwd, prompt, branch, start }),
		{
			rejectionAdvice:
				"No session was started. Revise the prompt to address every point above, then re-run the same command to preview the revision.",
		},
	);
	if (!decision.comments?.length)
		return { prompt, settings: decision.newSession };
	handoffApprovals.record(target, decision.newSession);
	returnApprovalComments(mode, decision);
	return undefined;
}
