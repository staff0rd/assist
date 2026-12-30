import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import { getCurrentOrigin } from "../backlog/getCurrentOrigin";
import type { HarnessKind } from "../../shared/harnesses";
import type { NodeBranchStart } from "../sessions/daemon/requestBranchStart";
import { newSessionBranch } from "../sessions/shared/newSessionBranch";
import type { PreviewRequest } from "../sessions/shared/requestPreviewDecision";
import type { HandoffMode } from "./HandoffMode";
import { targetRepoSessions } from "./targetRepoSessions";

export type HandoffContent = {
	prompt: string;
	/** What the session starts on unless another is picked. */
	harness: HarnessKind;
	/** Where the named branch starts. */
	start?: NodeBranchStart;
};

export function handoffPreview(
	sessionId: string,
	{
		mode,
		cwd,
		prompt,
		harness,
		branch,
		start,
	}: HandoffContent & {
		mode: HandoffMode;
		cwd: string;
		branch?: string;
	},
): PreviewRequest {
	return {
		sessionId,
		requestId: randomUUID(),
		title: "New session",
		body: prompt,
		prNumber: null,
		kind: "new-session",
		newSession: {
			type: mode,
			repo: basename(cwd),
			origin: getCurrentOrigin(cwd),
			...targetRepoSessions(cwd),
			harness,
			branch: branch && start ? newSessionBranch(branch, start) : undefined,
		},
	};
}
