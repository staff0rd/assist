import { Box, Chip } from "@mui/material";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { DiscardPrompt } from "./PrPreviewHeader/DiscardPrompt";
import { PreviewCloseButton } from "./PrPreviewHeader/PreviewCloseButton";
import { PreviewTitle } from "./PrPreviewHeader/PreviewTitle";
import { PreviewWidthToggle } from "./PrPreviewHeader/PreviewWidthToggle";
import { previewChip } from "./PrPreviewHeader/previewChip";
import { usePreviewCloseContext } from "./usePreviewCloseContext";

export function PrPreviewHeader({
	preview,
	draft,
	onClose,
}: {
	preview: PrPreview;
	draft: boolean;
	onClose?: () => void;
}) {
	const chip = previewChip(preview, draft);
	const { unsent, askingId, ask } = usePreviewCloseContext();
	const asking = askingId === preview.requestId;
	return (
		<>
			<Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
				<PreviewTitle preview={preview} />
				<Chip size="small" label={chip.label} color={chip.color} />
				<PreviewWidthToggle />
				{onClose && (
					<PreviewCloseButton
						onClose={() => (unsent ? ask(preview.requestId) : onClose())}
					/>
				)}
			</Box>
			{onClose && asking && unsent && (
				<DiscardPrompt
					unsent={unsent}
					onKeep={() => ask(undefined)}
					onDiscard={() => {
						ask(undefined);
						onClose();
					}}
				/>
			)}
		</>
	);
}
