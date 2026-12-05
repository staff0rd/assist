import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { previewChip } from "../../App/SessionContent/PrPreviewHeader/previewChip";

export function previewKindColor(preview: PrPreview): string {
	const { color } = previewChip(preview, preview.draft === true);
	return color === "default" ? "text.secondary" : `${color}.main`;
}
