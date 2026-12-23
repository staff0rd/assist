import { Box, Chip, Link, Typography } from "@mui/material";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { PreviewCloseButton } from "./PrPreviewHeader/PreviewCloseButton";
import { PreviewWidthToggle } from "./PrPreviewHeader/PreviewWidthToggle";
import { previewChip } from "./PrPreviewHeader/previewChip";
import { splitPreviewTitle } from "./PrPreviewHeader/splitPreviewTitle";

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
	const titled = splitPreviewTitle(preview);
	return (
		<Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
			<Typography variant="subtitle1" sx={{ flex: 1, fontWeight: 600 }}>
				{titled ? (
					<>
						{titled.before}
						<Link
							href={titled.url}
							target="_blank"
							rel="noreferrer"
							underline="hover"
						>
							{titled.reference}
						</Link>
						{titled.after}
					</>
				) : (
					preview.title
				)}
			</Typography>
			<Chip size="small" label={chip.label} color={chip.color} />
			<PreviewWidthToggle />
			{onClose && <PreviewCloseButton onClose={onClose} />}
		</Box>
	);
}
