import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { previewKindColor } from "../PhonePreviewCard/previewKindColor";
import type { AskFooter } from "./AskFooter";

export function browserRequestFooter(preview: PrPreview): AskFooter {
	return {
		caption: "Browser request",
		color: previewKindColor(preview),
		title: preview.title,
	};
}
