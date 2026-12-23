import type { PrPreview } from "./SessionInfoBase";

/** Names a preview where its pane is not in view, so several open ones can be told apart. */
export function previewName({
	title,
	newSession,
}: Pick<PrPreview, "title" | "newSession">): string {
	return newSession ? `${title} in ${newSession.repo}` : title;
}
