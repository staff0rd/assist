import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import { getCurrentOrigin } from "../backlog/getCurrentOrigin";
import type { NodeBranchStart } from "../sessions/daemon/requestBranchStart";
import type { NewSessionDetails } from "../sessions/shared/newSessionDetailsSchema";
import type { PreviewRequest } from "../sessions/shared/requestPreviewDecision";
import type { HandoffMode } from "./planHandoffLaunch";
import { targetRepoSessions } from "./targetRepoSessions";

function branchDetails(
	name: string | undefined,
	start: NodeBranchStart | undefined,
): NewSessionDetails["branch"] {
	if (name === undefined || !start) return undefined;
	return {
		name,
		start: start.kind,
		ref: start.kind === "default" ? start.ref : undefined,
		node: start.node,
	};
}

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
			branch: branchDetails(branch, start),
		},
	};
}
