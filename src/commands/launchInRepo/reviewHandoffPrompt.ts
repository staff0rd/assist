import type { NodeBranchStart } from "../sessions/daemon/requestBranchStart";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { appendPreviewTarget } from "../sessions/shared/previewCommandKey";
import { confirmHandoffInChat } from "./confirmHandoffInChat";
import { describeBranchStart } from "./describeBranchStart";
import { handoffApprovals } from "./handoffApprovals";
import { handoffPreview } from "./handoffPreview";
import { returnApprovalComments } from "./returnApprovalComments";
import type { HandoffMode } from "./planHandoffLaunch";

type HandoffPrompt = {
	mode: HandoffMode;
	cwd: string;
	prompt: string;
	branch?: string;
	/** Where the named branch starts. */
	start?: NodeBranchStart;
	confirmed?: boolean;
};

/** The approved prompt to send; undefined when the agent must first confirm it in chat or apply the comments left on approval. */
export async function reviewHandoffPrompt({
	mode,
	cwd,
	prompt,
	branch,
	start,
	confirmed,
}: HandoffPrompt): Promise<string | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		return confirmHandoffInChat(
			mode,
			prompt,
			confirmed,
			branch && start && describeBranchStart(branch, start),
		);

	const target = { sessionId, mode, cwd, branch };
	const approved = handoffApprovals.take(target);
	if (confirmed) {
		if (approved) return prompt;
		throw new Error(
			"--confirmed in a web session only follows an approval with comments; re-run without it to preview the prompt",
		);
	}

	appendPreviewTarget(branch ? `${cwd} ${branch}` : cwd);
	const decision = await awaitPreviewApproval(
		"Session prompt preview",
		handoffPreview(sessionId, { mode, cwd, prompt, branch, start }),
		{
			rejectionAdvice:
				"No session was started. Revise the prompt to address every point above, then re-run the same command to preview the revision.",
		},
	);
	if (!decision.comments?.length) return prompt;
	handoffApprovals.record(target);
	returnApprovalComments(mode, decision);
	return undefined;
}
