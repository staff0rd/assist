import type { PreviewKind } from "../../../../../../shared/SessionInfoBase";

export type ChipSpec = {
	label: string;
	color: "success" | "info" | "warning" | "check" | "default";
};

/** Chips of the kinds that are labelled the same whatever the preview holds. */
export const kindChips: Partial<Record<PreviewKind, ChipSpec>> = {
	"pr-comment": { label: "PR comment", color: "default" },
	"github-issue-comment": { label: "GitHub issue comment", color: "default" },
	"github-issue-edit": { label: "Edit GitHub issue", color: "warning" },
	"github-issue-refine": { label: "Refine stories", color: "warning" },
	"miro-board": { label: "Miro boxes", color: "info" },
	"slack-post": { label: "Slack post", color: "success" },
	show: { label: "Show", color: "default" },
	ask: { label: "Ask", color: "info" },
	rule: { label: "Rule", color: "warning" },
	question: { label: "Question", color: "info" },
	check: { label: "Check", color: "check" },
	"browser-request": { label: "Browser", color: "warning" },
	design: { label: "Design", color: "check" },
	"high-level-review": { label: "Checklist", color: "info" },
	"github-issue": { label: "New GitHub issue", color: "success" },
};
