import type { PrPreview } from "../../../../shared/SessionInfoBase";
import type { PrPreviewPaneProps } from "../../App/SessionContent/PrPreviewSlideInPane/PrPreviewPaneProps";
import type { SessionInfo } from "../../types";

export type PhonePreviewProps = {
	preview: PrPreview;
	session: SessionInfo;
	keyboardOpen: boolean;
	sendInput: (sessionId: string, data: string) => void;
	onDecision: PrPreviewPaneProps["onDecision"];
};
