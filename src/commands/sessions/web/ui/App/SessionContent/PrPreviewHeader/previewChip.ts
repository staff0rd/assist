import type { PrPreview } from "../../../../../shared/SessionInfoBase";

type ChipSpec = {
	label: string;
	color: "success" | "info" | "warning" | "check" | "default";
};

export function previewChip(preview: PrPreview, draft: boolean): ChipSpec {
	if (preview.kind === "pr-comment")
		return { label: "PR comment", color: "default" };

	if (preview.kind === "github-issue-comment")
		return { label: "GitHub issue comment", color: "default" };

	if (preview.kind === "github-issue-edit")
		return { label: "Edit GitHub issue", color: "warning" };

	if (preview.kind === "github-issue-refine")
		return { label: "Refine stories", color: "warning" };

	if (preview.kind === "miro-board")
		return { label: "Miro boxes", color: "info" };

	if (preview.kind === "slack-post")
		return { label: "Slack post", color: "success" };

	if (preview.kind === "show") return { label: "Show", color: "default" };

	if (preview.kind === "ask") return { label: "Ask", color: "info" };

	if (preview.kind === "rule") return { label: "Rule", color: "warning" };

	if (preview.kind === "question") return { label: "Question", color: "info" };

	if (preview.kind === "check") return { label: "Check", color: "check" };

	if (preview.kind === "design") return { label: "Design", color: "check" };

	if (preview.kind === "high-level-review")
		return { label: "Checklist", color: "info" };

	if (preview.kind === "github-issue")
		return { label: "New GitHub issue", color: "success" };

	if (preview.kind === "backlog-item")
		return preview.itemType === "bug"
			? { label: "Bug", color: "warning" }
			: { label: "Story", color: "info" };

	if (preview.prNumber !== null)
		return { label: `Update #${preview.prNumber}`, color: "info" };

	return draft
		? { label: "New draft PR", color: "success" }
		: { label: "New PR", color: "success" };
}
