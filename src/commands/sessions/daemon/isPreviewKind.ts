import type { PreviewKind } from "../shared/SessionInfoBase";

const PREVIEW_KINDS: PreviewKind[] = [
	"pr",
	"backlog-item",
	"pr-comment",
	"github-issue",
	"github-issue-comment",
	"github-issue-edit",
	"github-issue-refine",
	"miro-board",
	"slack-post",
	"high-level-review",
	"show",
	"ask",
	"new-session",
	"question",
	"check",
	"design",
	"rule",
	"browser-request",
];

export function isPreviewKind(value: unknown): value is PreviewKind {
	return PREVIEW_KINDS.includes(value as PreviewKind);
}
