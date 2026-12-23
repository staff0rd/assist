import { Box, Chip } from "@mui/material";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { DiscardPrompt } from "./PrPreviewHeader/DiscardPrompt";
import { PreviewCloseButton } from "./PrPreviewHeader/PreviewCloseButton";
import { PreviewTitle } from "./PrPreviewHeader/PreviewTitle";
import { PreviewWidthToggle } from "./PrPreviewHeader/PreviewWidthToggle";
import { previewChip } from "./PrPreviewHeader/previewChip";
import { usePreviewClosePrompt } from "./usePreviewClosePrompt";
import { usePreviewHeaderCloseContext } from "./usePreviewHeaderCloseContext";

export function PrPreviewHeader({
	preview,
	draft,
	onClose,
}: {
	preview: PrPreview;
	draft: boolean;
	onClose: () => void;
}) {
	const chip = previewChip(preview, draft);
	const closable = usePreviewHeaderCloseContext();
	const { requestClose, prompt } = usePreviewClosePrompt(
		preview.requestId,
		onClose,
	);
	return (
		<>
			<Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
				<PreviewTitle preview={preview} />
				<Chip size="small" label={chip.label} color={chip.color} />
				<PreviewWidthToggle />
				{closable && <PreviewCloseButton onClose={requestClose} />}
			</Box>
			{closable && prompt && <DiscardPrompt {...prompt} />}
		</>
	);
}
