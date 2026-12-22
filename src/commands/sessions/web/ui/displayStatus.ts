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

function activeDecisionPreview(session: SessionInfo) {
	return sessionDecisionPreviews(session).find(
		(p) =>
			session.status === "waiting" ||
			(session.status === "running" &&
				!session.resumedOverPreviews?.includes(p.requestId)),
	);
}

/** The Firefox prompt a live session is blocked on, unless a decision preview takes precedence. */
export function activeBrowserPrompt(session: SessionInfo) {
	if (session.status !== "running" && session.status !== "waiting") return;
	return activeDecisionPreview(session) ? undefined : session.browserPrompt;
}

export function displayStatus(session: SessionInfo): DisplayStatus {
	const preview = activeDecisionPreview(session);
	if (preview) {
		if (QUESTION_KINDS.has(preview.kind)) return "question";
		if (preview.kind === "design") return "design";
		if (preview.kind === "check") return "check";
		return "waiting";
	}
	return activeBrowserPrompt(session) ? "waiting" : session.status;
}
