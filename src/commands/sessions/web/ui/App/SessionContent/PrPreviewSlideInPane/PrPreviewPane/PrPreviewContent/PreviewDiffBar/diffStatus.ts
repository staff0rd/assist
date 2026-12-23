import type { PreviewDiff } from "../usePreviewDiff";

export function diffStatus({
	view,
	count,
	current,
}: Pick<PreviewDiff, "view" | "count" | "current">): string {
	if (view === "result") return "What will be saved";
	if (count === 0) return "No text changes";
	if (current !== undefined) return `Change ${current + 1} of ${count}`;
	return `${count} change${count === 1 ? "" : "s"}`;
}
