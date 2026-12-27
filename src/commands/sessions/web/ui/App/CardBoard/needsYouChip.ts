import { newestOpenPreview } from "../../newestOpenPreview";
import { activeBrowserPrompt, displayStatus } from "../../displayStatus";
import type { BrowserPrompt } from "../../../../shared/SessionInfoBase";
import type { SessionInfo } from "../../types";

type NeedsYouChip = {
	label: string;
	color: "warning" | "check";
	prompt?: BrowserPrompt;
};

const PREVIEW_LABELS: Record<string, string> = {
	ask: "Plan",
	"new-session": "New session",
	design: "Design",
	pr: "Review",
	"high-level-review": "Review",
	"slack-post": "Review",
	"miro-board": "Review",
	rule: "Review",
	"browser-request": "Browser",
};

export function needsYouChip(session: SessionInfo): NeedsYouChip {
	const status = displayStatus(session);
	if (status === "check") return { label: "Check", color: "check" };
	if (status === "question") return { label: "Question", color: "warning" };
	const prompt = activeBrowserPrompt(session);
	if (prompt) return { label: "Browser", color: "warning", prompt };
	const kind = newestOpenPreview(session)?.kind;
	return {
		label: (kind && PREVIEW_LABELS[kind]) ?? "Waiting",
		color: "warning",
	};
}
