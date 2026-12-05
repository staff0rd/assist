import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { parseCheckPreview } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/parseCheckPreview";
import { previewKindColor } from "../PhonePreviewCard/previewKindColor";
import type { AskFooter } from "./AskFooter";

export function checkFooter(preview: PrPreview): AskFooter {
	return {
		caption: "Manual check",
		color: previewKindColor(preview),
		title: parseCheckPreview(preview.body).title || preview.title,
	};
}
