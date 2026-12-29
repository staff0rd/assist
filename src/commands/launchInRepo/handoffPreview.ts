import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import { getCurrentOrigin } from "../backlog/getCurrentOrigin";
import type { NodeBranchStart } from "../sessions/daemon/requestBranchStart";
import { newSessionBranch } from "../sessions/shared/newSessionBranch";
import type { PreviewRequest } from "../sessions/shared/requestPreviewDecision";
import type { HandoffMode } from "./planHandoffLaunch";
import { targetRepoSessions } from "./targetRepoSessions";

export function handoffPreview(
	sessionId: string,
	{
		mode,
		cwd,
		prompt,
		branch,
		start,
	}: {
		mode: HandoffMode;
		cwd: string;
		prompt: string;
		branch?: string;
		start?: NodeBranchStart;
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
			branch: branch && start ? newSessionBranch(branch, start) : undefined,
		},
	};
}
