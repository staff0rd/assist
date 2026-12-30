import type { HarnessKind } from "../../shared/harnesses";
import type { NodeBranchStart } from "../sessions/daemon/requestBranchStart";
import { confirmHandoffInChat } from "./confirmHandoffInChat";
import { describeBranchStart } from "./describeBranchStart";
import { handoffApprovals } from "./handoffApprovals";
import { previewHandoff } from "./previewHandoff";
import type { HandoffMode } from "./HandoffMode";
import type { ApprovedHandoff } from "./planHandoffLaunch";

type HandoffPrompt = {
	mode: HandoffMode;
	cwd: string;
	prompt: string;
	/** What the session starts on unless another is picked. */
	harness: HarnessKind;
	branch?: string;
	/** Where the named branch starts. */
	start?: NodeBranchStart;
	confirmed?: boolean;
};

/** The approved prompt and session settings; undefined when the agent must first confirm it in chat or apply the comments left on approval. */
export async function reviewHandoffPrompt({
	mode,
	cwd,
	prompt,
	harness,
	branch,
	start,
	confirmed,
}: HandoffPrompt): Promise<ApprovedHandoff | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		return confirmHandoffInChat(
			mode,
			prompt,
			confirmed,
			branch && start && describeBranchStart(branch, start),
		)
			? { prompt }
			: undefined;

	const target = { sessionId, mode, cwd, branch };
	const approved = handoffApprovals.take(target);
	if (confirmed) {
		if (approved) return { prompt, settings: approved.settings };
		throw new Error(
			"--confirmed in a web session only follows an approval with comments; re-run without it to preview the prompt",
		);
	}

	return previewHandoff(target, { prompt, harness, start });
}
