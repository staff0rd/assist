import { sessionDecisionPreviews } from "../../shared/sessionDecisionPreviews";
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
	const preview = sessionDecisionPreviews(session).find(
		(p) =>
			session.status === "waiting" ||
			(session.status === "running" &&
				!session.resumedOverPreviews?.includes(p.requestId)),
	);
	if (preview) {
		if (QUESTION_KINDS.has(preview.kind)) return "question";
		if (preview.kind === "design") return "design";
		if (preview.kind === "check") return "check";
		return "waiting";
	}
	return session.status;
}
