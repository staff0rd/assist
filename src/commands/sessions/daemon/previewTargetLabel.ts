import type { PreviewItemType, PreviewKind } from "../shared/SessionInfoBase";

export function previewTargetLabel(
	kind: PreviewKind,
	itemType: PreviewItemType,
	prNumber: number | null,
	draft: boolean,
): string {
	if (kind === "pr-comment") return "pr comment";
	if (kind === "github-issue-comment") return "github issue comment";
	if (kind === "github-issue-edit") return "github issue edit";
	if (kind === "github-issue-refine") return "github issue refine";
	if (kind === "github-issue") return "github issue";
	if (kind === "miro-board") return "miro anchors";
	if (kind === "slack-post") return "slack post";
	if (kind === "high-level-review") return "high-level review";
	if (kind === "show") return "show";
	if (kind === "ask") return "ask";
	if (kind === "new-session") return "new session";
	if (kind === "question") return "question";
	if (kind === "check") return "check";
	if (kind === "design") return "design";
	if (kind === "rule") return "rule";
	if (kind === "browser-request") return "browser request";
	if (kind === "backlog-item") return `backlog ${itemType}`;
	if (prNumber !== null) return `edit #${prNumber}`;
	return draft ? "create draft" : "create";
}
