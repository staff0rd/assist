import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import { isAgentHarness } from "../../lib/isAgentHarness";
import type { GithubAssistMode } from "../../shared/githubAssistModes";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { formatPreviewComments } from "../sessions/shared/formatPreviewComments";
import { appendPreviewTarget } from "../sessions/shared/previewCommandKey";

type HandoffPrompt = {
	mode: GithubAssistMode;
	cwd: string;
	prompt: string;
	confirmed?: boolean;
};

const reviseAdvice =
	"Revise the prompt to address every point above, then re-run the same command to preview the revision.";

/** Whether the prompt may be sent now; throws when the reviewer wants it changed first. */
export async function reviewHandoffPrompt({
	mode,
	cwd,
	prompt,
	confirmed,
}: HandoffPrompt): Promise<boolean> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) {
		if (confirmed || !isAgentHarness()) return true;
		console.log(prompt);
		console.log(
			`\nDraft only: no ${mode} session was started. Show this prompt in the chat, apply any changes the user asks for, then re-run with --confirmed to start the session.`,
		);
		return false;
	}
	if (confirmed)
		throw new Error(
			"--confirmed cannot be used in a web session; the preview pane is the gate, so re-run without it",
		);

	appendPreviewTarget(cwd);
	const { comments = [] } = await awaitPreviewApproval(
		"Session prompt preview",
		{
			sessionId,
			requestId: randomUUID(),
			title: `Start a ${mode} session in ${basename(cwd)}`,
			body: prompt,
			prNumber: null,
			kind: "ask",
		},
		{ rejectionAdvice: `No session was started. ${reviseAdvice}` },
	);
	if (comments.length === 0) return true;
	throw new Error(
		`the prompt was approved with comments, which it does not reflect yet:\n\n${[...formatPreviewComments(comments)].join("\n")}\n\n${reviseAdvice}`,
	);
}
