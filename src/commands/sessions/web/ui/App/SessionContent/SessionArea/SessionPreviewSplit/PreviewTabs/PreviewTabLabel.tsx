import Box from "@mui/material/Box";
import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";
import { previewChip } from "../../../PrPreviewHeader/previewChip";

export function PreviewTabLabel({ preview }: { preview: PrPreview }) {
	const chip = previewChip(preview, preview.draft === true);
	const dot =
		chip.color === "default" ? "text.secondary" : `${chip.color}.main`;
	return (
		<Box
			component="span"
			sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}
		>
			<Box
				component="span"
				aria-hidden
				sx={{
					flexShrink: 0,
					width: (t) => t.spacing(1),
					height: (t) => t.spacing(1),
					borderRadius: "50%",
					bgcolor: dot,
				}}
			/>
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
				{preview.title}
			</Box>
		</Box>
	);
}
