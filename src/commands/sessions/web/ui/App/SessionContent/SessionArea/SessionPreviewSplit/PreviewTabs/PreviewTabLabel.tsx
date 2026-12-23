import Box from "@mui/material/Box";
import { previewName } from "../../../../../../../shared/previewName";
import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";
import { previewChip } from "../../../PrPreviewHeader/previewChip";
import { PreviewTabClose } from "./PreviewTabClose";
import { PreviewTabDot } from "./PreviewTabLabel/PreviewTabDot";
import { PreviewTabMarkerBadge } from "./PreviewTabMarkerBadge";
import type { PreviewTabMarker } from "./previewTabMarkers";

export function PreviewTabLabel({
	preview,
	marker,
	onClose,
}: {
	preview: PrPreview;
	marker?: PreviewTabMarker | undefined;
	onClose?: (() => void) | undefined;
}) {
	const name = previewName(preview);
	const chip = previewChip(preview, preview.draft === true);
	return (
		<Box
			component="span"
			sx={{
				display: "flex",
				alignItems: "center",
				gap: 0.75,
				minWidth: 0,
				width: "100%",
			}}
		>
			<PreviewTabDot color={chip.color} />
			<Box component="span" sx={{ flexShrink: 0, fontWeight: 600 }}>
				{chip.label}
			</Box>
			<Box
				component="span"
				sx={{
					minWidth: 0,
					overflow: "hidden",
					textOverflow: "ellipsis",
					whiteSpace: "nowrap",
					color: "text.secondary",
				}}
			>
				{name}
			</Box>
			<PreviewTabMarkerBadge marker={marker} />
			{onClose && <PreviewTabClose title={name} onClose={onClose} />}
		</Box>
	);
}
