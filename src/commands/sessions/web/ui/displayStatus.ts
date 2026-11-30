import type { SessionInfo, SessionStatus } from "./types";

const QUESTION_KINDS = new Set<string | undefined>([
	"question",
	"backlog-item",
	"github-issue",
	"github-issue-edit",
	"github-issue-refine",
	"github-issue-comment",
	"pr-comment",
]);

export type DisplayStatus =
	| SessionStatus
	| "idle"
	| "question"
	| "design"
	| "check";

export function displayStatus(session: SessionInfo): DisplayStatus {
	const preview = session.pendingPrPreview;
	if (
		preview &&
		preview.kind !== "show" &&
		(session.status === "waiting" ||
			(session.status === "running" &&
				preview.requestId !== session.resumedOverPreview))
	) {
		if (QUESTION_KINDS.has(preview.kind)) return "question";
		if (preview.kind === "design") return "design";
		if (preview.kind === "check") return "check";
		return "waiting";
	}
	return session.status;
}
