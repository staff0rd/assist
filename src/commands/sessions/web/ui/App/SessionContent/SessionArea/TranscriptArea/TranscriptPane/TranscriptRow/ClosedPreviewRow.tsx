import Box from "@mui/material/Box";
import type { ClosedPreview } from "../../../../../../../../shared/ClosedPreview";
import { previewName } from "../../../../../../../../shared/previewName";
import { sessionTextSize } from "../../../../../sessionTextSize";
import { previewChip } from "../../../../PrPreviewHeader/previewChip";

export function ClosedPreviewRow({ preview }: { preview: ClosedPreview }) {
	const chip = previewChip({ ...preview, requestId: "", body: "" }, false);
	return (
		<Box
			sx={{
				mb: 1.5,
				pl: 1.5,
				fontSize: sessionTextSize(12),
				color: "text.secondary",
			}}
		>
			<div>
				{chip.label}: {previewName(preview)}
			</div>
			<div>Closed without a decision</div>
		</Box>
	);
}
