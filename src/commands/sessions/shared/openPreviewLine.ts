import { previewName } from "./previewName";
import type { PrPreview } from "./SessionInfoBase";

export type OpenPreviewSummary = { id: string; kind: string; title: string };

export function toOpenPreviewSummary(preview: PrPreview): OpenPreviewSummary {
	return {
		id: preview.requestId,
		kind: preview.kind ?? "pr",
		title: previewName(preview).replace(/\s+/g, " ").trim(),
	};
}

export function openPreviewLine({
	id,
	kind,
	title,
}: OpenPreviewSummary): string {
	return `- ${kind} "${title}" (${id})`;
}
