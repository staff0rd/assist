import { previewName } from "../../../../shared/previewName";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { previewChip } from "../../App/SessionContent/PrPreviewHeader/previewChip";
import { previewKindColor } from "../PhonePreviewCard/previewKindColor";
import type { AskFooter } from "./AskFooter";

function kindName(preview: PrPreview) {
	if (preview.kind === "backlog-item") return "Backlog item";
	return previewChip(preview, preview.draft === true).label;
}

export function previewFooter(preview: PrPreview): AskFooter {
	return {
		caption: `${kindName(preview)} · needs you`,
		color: previewKindColor(preview),
		title: previewName(preview),
	};
}
