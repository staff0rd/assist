import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { previewKindColor } from "../PhonePreviewCard/previewKindColor";
import { isSigninPreview } from "../../isSigninPreview";
import type { AskFooter } from "./AskFooter";

export function browserRequestFooter(preview: PrPreview): AskFooter {
	return {
		caption: isSigninPreview(preview) ? "Sign-in request" : "Browser request",
		color: previewKindColor(preview),
		title: preview.title,
	};
}
