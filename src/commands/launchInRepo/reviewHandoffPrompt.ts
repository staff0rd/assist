import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { printApprovedComments } from "../sessions/shared/printApprovedComments";
import { appendPreviewTarget } from "../sessions/shared/previewCommandKey";
import { confirmHandoffInChat } from "./confirmHandoffInChat";
import { handoffApprovals } from "./handoffApprovals";
import { handoffPreview } from "./handoffPreview";
import type { HandoffMode } from "./planHandoffLaunch";

type HandoffPrompt = {
	mode: HandoffMode;
	cwd: string;
	prompt: string;
	branch?: string;
	/** Where a named branch starts, shown above the prompt. */
	startsAt?: string;
	confirmed?: boolean;
};

/** The approved prompt to send; undefined when the agent must first confirm it in chat or apply the comments left on approval. */
export async function reviewHandoffPrompt({
	mode,
	cwd,
	prompt,
	branch,
	startsAt,
	confirmed,
}: HandoffPrompt): Promise<string | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		return confirmHandoffInChat(mode, prompt, confirmed, startsAt);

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
		handoffPreview(sessionId, { mode, cwd, prompt, startsAt }),
		{
			rejectionAdvice:
				"No session was started. Revise the prompt to address every point above, then re-run the same command to preview the revision.",
		},
	);
	if (!decision.comments?.length) return prompt;
	handoffApprovals.record(target);
	printApprovedComments(decision);
	console.log(
		`No ${mode} session was started yet. Edit the prompt to apply every comment, changing nothing else, then re-run the same command with the edited prompt and --confirmed. That starts the session without another preview. Only the prompt is sent, so do not quote or mention the comments in it.`,
	);
	return undefined;
}
