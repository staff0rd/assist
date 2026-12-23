import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import type { PreviewRequest } from "../sessions/shared/requestPreviewDecision";
import type { HandoffMode } from "./planHandoffLaunch";

export function handoffPreview(
	sessionId: string,
	{
		mode,
		cwd,
		prompt,
		startsAt,
	}: { mode: HandoffMode; cwd: string; prompt: string; startsAt?: string },
): PreviewRequest {
	return {
		sessionId,
		requestId: randomUUID(),
		title: `Start a ${mode} session in ${basename(cwd)}`,
		body: startsAt ? `${startsAt}\n\n---\n\n${prompt}` : prompt,
		prNumber: null,
		kind: "ask",
	};
}
