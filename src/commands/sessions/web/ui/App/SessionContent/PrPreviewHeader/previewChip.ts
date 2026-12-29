import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { isSigninPreview } from "../../../isSigninPreview";
import { type ChipSpec, kindChips } from "./previewChip/kindChips";

const newSessionChips = {
	draft: { label: "Draft", color: "info" },
	bug: { label: "Bug", color: "warning" },
	prompt: { label: "Prompt", color: "success" },
} as const;

export function previewChip(preview: PrPreview, draft: boolean): ChipSpec {
	if (isSigninPreview(preview)) return { label: "Sign-in", color: "warning" };
	const fixed = preview.kind && kindChips[preview.kind];
	if (fixed) return fixed;

	if (preview.kind === "new-session")
		return preview.newSession
			? newSessionChips[preview.newSession.type]
			: { label: "New session", color: "info" };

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
