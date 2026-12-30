import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { appendPreviewTarget } from "../sessions/shared/previewCommandKey";
import { handoffApprovals, type HandoffTarget } from "./handoffApprovals";
import { type HandoffContent, handoffPreview } from "./handoffPreview";
import type { HandoffMode } from "./HandoffMode";
import type { ApprovedHandoff } from "./planHandoffLaunch";
import { returnApprovalComments } from "./returnApprovalComments";

/** Previews the prompt in the session's pane; undefined when it was approved with comments the agent must apply first. */
export async function previewHandoff(
	target: HandoffTarget & { mode: HandoffMode },
	content: HandoffContent,
): Promise<ApprovedHandoff | undefined> {
	const { sessionId, mode, cwd, branch } = target;
	appendPreviewTarget(branch ? `${cwd} ${branch}` : cwd);
	const decision = await awaitPreviewApproval(
		"Session prompt preview",
		handoffPreview(sessionId, { ...content, mode, cwd, branch }),
		{
			rejectionAdvice:
				"No session was started. Revise the prompt to address every point above, then re-run the same command to preview the revision.",
		},
	);
	if (!decision.comments?.length)
		return { prompt: content.prompt, settings: decision.newSession };
	handoffApprovals.record(target, decision.newSession);
	returnApprovalComments(mode, decision);
	return undefined;
}
